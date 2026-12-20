/** GENOME Intellectual Dojo — Storage Test Suite */
import test from 'node:test';
import assert from 'node:assert/strict';
import { STORAGE_KEY, SCHEMA_VERSION, createInitialState, validateState,
    assertValidState, recordAttempt, getStatistics, serializeState,
    deserializeState, saveState, loadState, resetState, createMemoryStorage
} from '../js/storage.js';
import { DOMAINS, CHALLENGES } from '../js/challenges.js';
import { updateMastery, calculateOverallMastery, identifyWeakestDomain } from '../js/ai-engine.js';
const c = CHALLENGES[0];
const wrong = (c.correctAnswer + 1) % c.options.length;
const fresh = createInitialState;
const attempt = (s, answer = c.correctAnswer) => recordAttempt(s, c.id, answer, s.updatedAt);
const approx = (a,b) => assert.ok(Math.abs(a-b)<1e-9);
let n=0;
const check = (name, fn) => test(`${String(++n).padStart(2,'0')} - ${name}`, fn);
// 1. Initialization
check('Storage configuration', () => { assert.equal(SCHEMA_VERSION,1); assert.equal(STORAGE_KEY,'genome-intellectual-dojo:learner-state'); });
check('Initial state is valid', () => { const s=fresh(); assert.deepEqual(validateState(s),{valid:true,errors:[]}); assert.equal(s.createdAt,s.updatedAt); assert.equal(s.schemaVersion,1); });
check('Initial mastery covers all domains', () => assert.deepEqual(fresh().mastery,Object.fromEntries(DOMAINS.map(d=>[d.id,0.3]))));
check('Initial progress is empty', () => { const s=fresh(); assert.deepEqual(s.history,[]); assert.deepEqual(s.completedChallenges,[]); assert.deepEqual(s.statistics,{totalAttempts:0,correctAttempts:0,incorrectAttempts:0}); });
check('Initial states are independent', () => { const a=fresh(),b=fresh(); a.mastery[c.domain]=1; a.history.push({}); assert.equal(b.mastery[c.domain],0.3); assert.equal(b.history.length,0); });
// 2. Validation
function invalid(s, pattern) { const before=structuredClone(s); const r=validateState(s); assert.equal(r.valid,false); assert.ok(r.errors.some(e=>pattern.test(e)),r.errors.join('; ')); assert.deepEqual(s,before); assert.throws(()=>assertValidState(s),TypeError); }
check('Non-object states rejected',()=>{for(const x of [null,[],1,'x',undefined]) invalid(x,/object/);});
check('Unsupported schema rejected',()=>invalid({...fresh(),schemaVersion:2},/schema version/));
check('Malformed timestamps rejected',()=>{for(const k of ['createdAt','updatedAt']) invalid({...fresh(),[k]:'invalid'},/timestamp/);});
check('Reversed state chronology rejected',()=>invalid({...fresh(),updatedAt:'2000-01-01T00:00:00.000Z'},/precedes creation/));
check('Missing and extra mastery domains rejected',()=>{let s=fresh(); delete s.mastery[c.domain]; invalid(s,/mastery/); s=fresh(); s.mastery.unknown=0.3; invalid(s,/Unknown mastery domain/);});
check('Invalid mastery probabilities rejected',()=>{for(const v of [-1,2,NaN,Infinity,'0.3']){const s=fresh();s.mastery[c.domain]=v;invalid(s,/Invalid mastery/);}});
check('Unknown and duplicate completions rejected',()=>{let s=fresh();s.completedChallenges=['nonexistent-id'];invalid(s,/Unknown completed/);s=attempt(fresh());s.completedChallenges.push(c.id);invalid(s,/Duplicate completed/);});
check('Malformed history rejected',()=>{invalid({...fresh(),history:null},/Invalid attempt history/);invalid({...fresh(),history:[null]},/Invalid attempt record/);});
check('Attempt metadata and answers validated',()=>{for(const [k,v,p] of [['challengeId','nonexistent-id',/Unknown attempted/],['domain','unknown',/domain mismatch/],['difficulty','unknown',/difficulty mismatch/],['selectedAnswer',-1,/Invalid selected/],['isCorrect',false,/Incorrect answer evaluation/],['timestamp','invalid',/Invalid attempt timestamp/]]){const s=attempt(fresh());s.history[0][k]=v;invalid(s,p);}});
check('Attempt chronology validated',()=>{const s=attempt(fresh());s.history[0].timestamp='2000-01-01T00:00:00.000Z';invalid(s,/chronology/);});
check('Completion and history must agree',()=>{const s=attempt(fresh());s.completedChallenges=[];invalid(s,/history disagree/);});
check('Statistics counters and totals validated',()=>{for(const v of [-1,0.5,Infinity,'1']){const s=fresh();s.statistics.totalAttempts=v;invalid(s,/Invalid statistics counters/);}const s=fresh();s.statistics.totalAttempts=1;invalid(s,/Statistics totals disagree/);s.statistics.correctAttempts=1;invalid(s,/Statistics and history disagree/);});
check('Valid assertion preserves identity',()=>{const s=fresh();assert.equal(assertValidState(s),s);});
// 3. Transactions and statistics
check('Correct attempt updates state and mastery',()=>{const s=fresh(),t=attempt(s);assert.deepEqual(t.history[0],{challengeId:c.id,domain:c.domain,difficulty:c.difficulty,selectedAnswer:c.correctAnswer,isCorrect:true,timestamp:s.updatedAt});approx(t.mastery[c.domain],updateMastery(0.3,true));assert.deepEqual(t.statistics,{totalAttempts:1,correctAttempts:1,incorrectAttempts:0});assert.deepEqual(t.completedChallenges,[c.id]);});
check('Incorrect attempt updates state and mastery',()=>{const t=attempt(fresh(),wrong);approx(t.mastery[c.domain],updateMastery(0.3,false));assert.equal(t.history[0].isCorrect,false);assert.deepEqual(t.statistics,{totalAttempts:1,correctAttempts:0,incorrectAttempts:1});assert.deepEqual(t.completedChallenges,[c.id]);});
check('Transactions do not mutate original or unrelated domains',()=>{const s=attempt(fresh()),before=structuredClone(s),t=attempt(s,wrong);assert.deepEqual(s,before);for(const d of DOMAINS)if(d.id!==c.domain)assert.equal(t.mastery[d.id],s.mastery[d.id]);t.history[0].selectedAnswer=wrong;assert.deepEqual(s,before);});
check('Repeated attempts count once for completion',()=>{const t=attempt(attempt(fresh()),wrong);assert.equal(t.history.length,2);assert.deepEqual(t.completedChallenges,[c.id]);assert.equal(t.statistics.totalAttempts,2);});
check('Invalid attempt inputs rejected without mutation',()=>{const s=fresh(),before=structuredClone(s);assert.throws(()=>recordAttempt(s,null,0),TypeError);assert.throws(()=>recordAttempt(s,'nonexistent-id',0),RangeError);for(const v of [-1,c.options.length,0.5,'0'])assert.throws(()=>recordAttempt(s,c.id,v),RangeError);assert.throws(()=>recordAttempt(s,c.id,0,'invalid'),TypeError);assert.throws(()=>recordAttempt(s,c.id,0,'2000-01-01T00:00:00.000Z'),RangeError);assert.deepEqual(s,before);});
check('Attempt advances update timestamp',()=>{const s=fresh(),time=new Date(Date.parse(s.updatedAt)+1000).toISOString();const t=recordAttempt(s,c.id,c.correctAnswer,time);assert.equal(t.updatedAt,time);assert.equal(t.createdAt,s.createdAt);});
check('Initial statistics are accurate',()=>{const s=fresh(),r=getStatistics(s);assert.equal(r.accuracy,0);assert.equal(r.completedChallenges,0);approx(r.overallMastery,0.3);assert.equal(r.weakestDomain,identifyWeakestDomain(s.mastery));});
check('Mixed statistics are accurate and read-only',()=>{const s=attempt(attempt(fresh()),wrong),before=structuredClone(s);assert.deepEqual(getStatistics(s),{totalAttempts:2,correctAttempts:1,incorrectAttempts:1,accuracy:0.5,completedChallenges:1,overallMastery:calculateOverallMastery(s.mastery),weakestDomain:identifyWeakestDomain(s.mastery)});assert.deepEqual(s,before);});
// 4. Serialization and persistence
check('JSON round trip preserves progress',()=>{const s=attempt(fresh());assert.deepEqual(deserializeState(serializeState(s)),s);});
check('Invalid serialization and deserialization rejected',()=>{assert.throws(()=>serializeState({}),TypeError);assert.throws(()=>deserializeState(null),TypeError);assert.throws(()=>deserializeState('{'),SyntaxError);assert.throws(()=>deserializeState('{}'),TypeError);});
check('Memory storage implements isolated string storage',()=>{const a=createMemoryStorage(),b=createMemoryStorage();assert.equal(a.getItem('x'),null);a.setItem(1,2);assert.equal(a.getItem('1'),'2');assert.equal(a.length,1);assert.equal(b.length,0);a.removeItem(1);assert.equal(a.length,0);a.setItem('x','y');a.clear();assert.equal(a.length,0);});
check('New load does not write data',()=>{const a=createMemoryStorage(),r=loadState(a);assert.equal(r.status,'new');assert.equal(r.warning,null);assert.equal(validateState(r.state).valid,true);assert.equal(a.length,0);});
check('Save and restore preserve exact state',()=>{const a=createMemoryStorage(),s=attempt(fresh());assert.equal(saveState(s,a),s);assert.equal(a.getItem(STORAGE_KEY),serializeState(s));assert.deepEqual(loadState(a),{state:s,status:'restored',warning:null});});
check('Invalid saves preserve previous data',()=>{const a=createMemoryStorage(),s=attempt(fresh());saveState(s,a);assert.throws(()=>saveState({},a),TypeError);assert.equal(a.getItem(STORAGE_KEY),serializeState(s));});
check('Corrupt or unsupported data recovers without overwriting',()=>{for(const raw of ['{','null','{}',JSON.stringify({...fresh(),schemaVersion:2})]){const a=createMemoryStorage();a.setItem(STORAGE_KEY,raw);const r=loadState(a);assert.equal(r.status,'recovered');assert.ok(r.warning);assert.equal(validateState(r.state).valid,true);assert.equal(r.state.history.length,0);assert.equal(a.getItem(STORAGE_KEY),raw);}});
check('Unavailable storage returns valid fallback',()=>{for(const a of [null,{}, {getItem(){throw Error('blocked');},setItem(){},removeItem(){}}]){const r=loadState(a);assert.equal(r.status,'unavailable');assert.ok(r.warning);assert.equal(validateState(r.state).valid,true);}});
check('Save and reset storage failures propagate',()=>{const a={getItem(){return null;},setItem(){throw Error('quota');},removeItem(){throw Error('blocked');}};assert.throws(()=>saveState(fresh(),a),/quota/);assert.throws(()=>resetState(a),/blocked/);});
check('Reset removes only application data',()=>{const a=createMemoryStorage();a.setItem('other','keep');saveState(attempt(fresh()),a);const s=resetState(a);assert.equal(a.getItem(STORAGE_KEY),null);assert.equal(a.getItem('other'),'keep');assert.equal(s.history.length,0);assert.equal(validateState(s).valid,true);assert.equal(loadState(a).status,'new');});
// 5. Integrated lifecycle
check('All challenges survive a complete persistence lifecycle',()=>{const a=createMemoryStorage();let s=fresh();for(const [i,q] of CHALLENGES.entries()){const answer=i%2===0?q.correctAnswer:(q.correctAnswer+1)%q.options.length;s=recordAttempt(s,q.id,answer,s.updatedAt);saveState(s,a);const r=loadState(a);assert.equal(r.status,'restored');assert.deepEqual(r.state,s);s=r.state;}assert.equal(s.completedChallenges.length,90);assert.equal(s.history.length,90);assert.equal(getStatistics(s).accuracy,0.5);assert.equal(validateState(s).valid,true);});
