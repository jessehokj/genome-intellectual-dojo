import { DOMAINS, CHALLENGES } from './challenges.js';
import { selectChallenge, identifyWeakestDomain } from './ai-engine.js';
import { createInitialState, recordAttempt, getStatistics, loadState, saveState, resetState } from './storage.js';

const $ = id => document.getElementById(id);
const domainName = id => DOMAINS.find(d => d.id === id)?.name ?? id;
const percent = value => `${Math.round(value * 100)}%`;
let state;
let activeChallenge = null;
let currentDomain = null;
let persistent = true;
let recoveryPending = false;
let lastSaveFailed = false;

function status(message) { $('app-status').textContent = message; }
function error(message = '') { $('app-error').textContent = message; }
function setEnabled(ids, enabled = true) { ids.forEach(id => { $(id).disabled = !enabled; }); }
function show(view) {
  for (const name of ['dashboard', 'training', 'progress']) {
    $(`view-${name}`).hidden = name !== view;
    const nav = $(`nav-${name}`);
    if (name === view) nav.setAttribute('aria-current', 'page');
    else nav.removeAttribute('aria-current');
  }
  if (view === 'progress') renderProgress();
  if (view === 'dashboard') renderDashboard();
  $(`${view}-heading`).focus();
}
function storageStatus(message, warning = '') {
  $('storage-status').textContent = message;
  $('storage-warning').textContent = warning;
}
function persist() {
  if (!persistent || recoveryPending) return;
  try {
    saveState(state);
    lastSaveFailed = false;
    $('retry-save').hidden = true;
    storageStatus('Progress saved in this browser.');
  } catch (cause) {
    lastSaveFailed = true;
    $('retry-save').hidden = false;
    $('retry-save').disabled = false;
    storageStatus('Progress is in memory but not saved.', String(cause?.message ?? cause));
  }
}
function renderDashboard() {
  const stats = getStatistics(state);
  $('metric-mastery').textContent = percent(stats.overallMastery);
  $('metric-accuracy').textContent = percent(stats.accuracy);
  $('metric-completed').textContent = String(stats.completedChallenges);
  $('metric-attempts').textContent = String(stats.totalAttempts);
  const list = $('domain-mastery-list');
  list.replaceChildren();
  for (const domain of DOMAINS) {
    const li = document.createElement('li');
    li.textContent = `${domain.name}: ${percent(state.mastery[domain.id])}`;
    list.append(li);
  }
  $('recommended-domain').textContent = `Focus: ${domainName(stats.weakestDomain)} (${percent(state.mastery[stats.weakestDomain])} estimated mastery)`;
}
function renderProgress() {
  const stats = getStatistics(state);
  $('progress-correct').textContent = String(stats.correctAttempts);
  $('progress-incorrect').textContent = String(stats.incorrectAttempts);
  $('progress-accuracy').textContent = percent(stats.accuracy);
  $('progress-completed').textContent = String(stats.completedChallenges);
  const performance = $('domain-performance');
  performance.replaceChildren();
  for (const domain of DOMAINS) {
    const p = document.createElement('p');
    p.textContent = `${domain.name}: ${percent(state.mastery[domain.id])}`;
    performance.append(p);
  }
  $('history-empty').hidden = state.history.length > 0;
  $('history-panel').hidden = state.history.length === 0;
  const tbody = $('history-body');
  tbody.replaceChildren();
  for (const attempt of [...state.history].reverse().slice(0, 50)) {
    const tr = document.createElement('tr');
    for (const value of [new Date(attempt.timestamp).toLocaleString(), attempt.challengeId, domainName(attempt.domain), attempt.isCorrect ? 'Correct' : 'Incorrect']) {
      const td = document.createElement('td');
      td.textContent = value;
      tr.append(td);
    }
    tbody.append(tr);
  }
}
function startChallenge(domain) {
  currentDomain = domain;
  $('domain-select').value = domain;
  activeChallenge = selectChallenge(CHALLENGES, domain, state.mastery[domain], state.completedChallenges);
  $('feedback-panel').hidden = true;
  $('challenge-panel').hidden = !activeChallenge;
  $('training-status').textContent = activeChallenge ? 'Choose an answer to continue.' : 'No challenge available for this domain.';
  if (!activeChallenge) return;
  $('challenge-domain').textContent = domainName(domain);
  $('challenge-difficulty').textContent = activeChallenge.difficulty;
  $('challenge-question').textContent = activeChallenge.question;
  const options = $('answer-options');
  options.replaceChildren();
  activeChallenge.options.forEach((option, index) => {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'answer';
    radio.value = String(index);
    radio.required = true;
    label.append(radio, document.createTextNode(` ${option}`));
    const wrapper = document.createElement('div');
    wrapper.append(label);
    options.append(wrapper);
  });
  $('answer-fieldset').disabled = false;
  $('submit-answer').disabled = false;
  $('challenge-question').focus();
}
function answer(event) {
  event.preventDefault();
  if (!activeChallenge) return;
  const selected = $('answer-form').querySelector('input[name="answer"]:checked');
  if (!selected) { $('training-status').textContent = 'Please select an answer.'; return; }
  try {
    const challenge = activeChallenge;
    const choice = Number(selected.value);
    state = recordAttempt(state, challenge.id, choice);
    persist();
    const correct = choice === challenge.correctAnswer;
    $('feedback-result').textContent = correct ? 'Correct answer!' : 'Not quite. Keep learning!';
    $('feedback-correct-answer').textContent = `Correct answer: ${challenge.options[challenge.correctAnswer]}`;
    $('feedback-explanation').textContent = `${challenge.explanation} ${challenge.application ?? ''}`;
    $('feedback-mastery').textContent = `Updated ${domainName(challenge.domain)} mastery: ${percent(state.mastery[challenge.domain])}`;
    $('answer-fieldset').disabled = true;
    $('submit-answer').disabled = true;
    $('feedback-panel').hidden = false;
    $('feedback-heading').focus();
    renderDashboard();
    activeChallenge = null;
  } catch (cause) { error(`Could not record answer: ${cause?.message ?? cause}`); }
}
function initialize() {
  try {
    const loaded = loadState();
    state = loaded.state;
    recoveryPending = loaded.status === 'recovered';
    persistent = loaded.status !== 'unavailable';
    if (recoveryPending) {
      storageStatus('Saved progress could not be read.', loaded.warning ?? 'Recovery decision required.');
      $('recovery-controls').hidden = false;
      setEnabled(['acknowledge-recovery', 'use-session-storage']);
    } else if (!persistent) {
      storageStatus('Session-only mode: progress will not persist.', loaded.warning ?? 'Browser storage unavailable.');
    } else {
      storageStatus(loaded.status === 'restored' ? 'Previous progress restored.' : 'Ready to save progress in this browser.');
    }
    for (const domain of DOMAINS) {
      const option = document.createElement('option');
      option.value = domain.id;
      option.textContent = domain.name;
      $('domain-select').append(option);
    }
    setEnabled(['nav-dashboard', 'nav-training', 'nav-progress', 'start-recommended', 'start-training', 'domain-select', 'load-challenge', 'end-training', 'next-challenge', 'request-reset', 'confirm-reset', 'cancel-reset']);
    for (const view of ['dashboard', 'training', 'progress']) $(`nav-${view}`).addEventListener('click', () => show(view));
    $('start-training').addEventListener('click', () => show('training'));
    $('start-recommended').addEventListener('click', () => { show('training'); startChallenge(identifyWeakestDomain(state.mastery)); });
    $('training-form').addEventListener('submit', event => { event.preventDefault(); const domain = $('domain-select').value; if (domain) startChallenge(domain); });
    $('answer-form').addEventListener('submit', answer);
    $('next-challenge').addEventListener('click', () => { if (currentDomain) startChallenge(currentDomain); });
    $('end-training').addEventListener('click', () => show('dashboard'));
    $('acknowledge-recovery').addEventListener('click', () => { recoveryPending = false; persistent = true; $('recovery-controls').hidden = true; storageStatus('Replacement authorized; progress will save after your next answer.'); });
    $('use-session-storage').addEventListener('click', () => { recoveryPending = false; persistent = false; $('recovery-controls').hidden = true; storageStatus('Session-only mode. Existing unreadable saved data will not be changed.'); });
    $('retry-save').addEventListener('click', () => { if (lastSaveFailed) persist(); });
    $('request-reset').addEventListener('click', () => { $('reset-confirmation').hidden = false; $('confirm-reset').focus(); });
    $('cancel-reset').addEventListener('click', () => { $('reset-confirmation').hidden = true; $('request-reset').focus(); });
    $('confirm-reset').addEventListener('click', () => {
      try {
        if (persistent && !recoveryPending) state = resetState();
        else state = createInitialState();
        activeChallenge = null;
        $('reset-confirmation').hidden = true;
        storageStatus(persistent && !recoveryPending ? 'Progress reset.' : 'Session progress reset.');
        renderProgress();
        renderDashboard();
        status('Learner progress reset.');
      } catch (cause) { error(`Reset failed: ${cause?.message ?? cause}`); }
    });
    renderDashboard();
    status('GENOME is ready. Select a domain or start recommended training.');
  } catch (cause) { error(`Application initialization failed: ${cause?.message ?? cause}`); status('Application unavailable.'); }
}
initialize();
