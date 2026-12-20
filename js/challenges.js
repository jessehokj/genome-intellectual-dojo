/**
 * GENOME Intellectual Dojo
 * Interdisciplinary Challenge Database
 *
 * Structured educational content for the
 * Bayesian Knowledge Tracing learning engine.
 */

export const DOMAINS = Object.freeze([
    { id: 'science', name: 'Science' },
    { id: 'mathematics', name: 'Mathematics' },
    { id: 'logic', name: 'Logic & Critical Thinking' },
    { id: 'technology', name: 'Technology' },
    { id: 'business', name: 'Business & Economics' },
    { id: 'humanities', name: 'Humanities & Social Sciences' }
].map(Object.freeze));

export const DIFFICULTIES = Object.freeze([
    'beginner',
    'intermediate',
    'advanced'
]);

function createChallenge(
    id,
    domain,
    difficulty,
    question,
    options,
    correctAnswer,
    explanation,
    concept,
    application,
    tags = []
) {
    return Object.freeze({
        id,
        domain,
        difficulty,
        question,
        options: Object.freeze([...options]),
        correctAnswer,
        explanation,
        concept,
        application,
        tags: Object.freeze([...tags])
    });
}

const bank = [];

function add(domain, difficulty, rows) {
    rows.forEach((row, index) => {
        const id = `${domain}-${difficulty[0]}${String(index + 1).padStart(2, '0')}`;

        bank.push(
            createChallenge(
                id,
                domain,
                difficulty,
                ...row
            )
        );
    });
}

// ==========================================
// DOMAIN 01: SCIENCE
// ==========================================

add('science', 'beginner', [
    [
        'Which organelle produces most ATP during aerobic respiration in human cells?',
        ['Nucleus', 'Mitochondrion', 'Golgi apparatus', 'Lysosome'],
        1,
        'Mitochondria generate most ATP through oxidative phosphorylation during aerobic respiration.',
        'Cellular bioenergetics',
        'Understanding metabolic diseases and cellular energy requirements.',
        ['biology', 'cells', 'metabolism']
    ],
    [
        'What is the basic structural unit of proteins?',
        ['Fatty acids', 'Nucleotides', 'Amino acids', 'Monosaccharides'],
        2,
        'Proteins consist of amino acids connected through peptide bonds.',
        'Protein structure',
        'Designing therapeutic proteins and understanding enzyme function.',
        ['biochemistry', 'proteins']
    ],
    [
        'Which process converts light energy into chemical energy in plants?',
        ['Photosynthesis', 'Fermentation', 'Osmosis', 'Respiration'],
        0,
        'Photosynthesis uses light energy to support the production of carbohydrates from carbon dioxide and water.',
        'Energy conversion',
        'Understanding ecosystems and developing bio-inspired solar technologies.',
        ['biology', 'energy']
    ],
    [
        'Which particle carries a negative electric charge?',
        ['Proton', 'Neutron', 'Photon', 'Electron'],
        3,
        'Electrons carry negative charge, while protons are positive and neutrons are electrically neutral.',
        'Atomic structure',
        'Understanding electricity, chemical bonding and electronic devices.',
        ['physics', 'chemistry']
    ],
    [
        'What is the primary function of DNA?',
        ['Store genetic information', 'Digest proteins', 'Transport oxygen', 'Produce mechanical force'],
        0,
        'DNA stores hereditary information used in cellular development, function and reproduction.',
        'Genetic information',
        'Genetic testing, biotechnology and precision medicine.',
        ['genetics', 'biology']
    ]
]);

add('science', 'intermediate', [
    [
        'Why can coating a drug delivery nanoparticle with polyethylene glycol prolong its circulation?',
        ['It eliminates all immune responses', 'It increases drug toxicity', 'It can reduce protein adsorption and immune clearance', 'It prevents all drug release'],
        2,
        'PEG can form a hydrated surface layer that reduces nonspecific protein adsorption and may delay immune clearance.',
        'Nanoparticle surface functionalization',
        'Engineering nanomedicine delivery systems.',
        ['nanomedicine', 'biomedical-engineering']
    ],
    [
        'A cell is placed in a strongly hypertonic solution. What is the expected initial response?',
        ['Water enters and the cell swells', 'Water leaves and the cell shrinks', 'DNA replication immediately begins', 'No water movement occurs'],
        1,
        'Water moves across the membrane toward the solution with higher effective solute concentration, causing cell shrinkage.',
        'Osmosis',
        'Designing appropriate intravenous fluids and cell culture media.',
        ['cell-biology', 'physiology']
    ],
    [
        'Why does an enzyme often lose activity at excessively high temperatures?',
        ['Its amino acids become DNA', 'It gains unlimited energy', 'Its substrate disappears automatically', 'Its functional three-dimensional structure may be disrupted'],
        3,
        'Excessive heat can disrupt interactions that stabilize protein structure, altering the active site and reducing catalytic activity.',
        'Protein denaturation',
        'Optimizing industrial enzymes and laboratory conditions.',
        ['biochemistry', 'enzymes']
    ],
    [
        'A researcher wants to determine whether a drug reduces cell proliferation. Which comparison is most appropriate?',
        ['Drug-treated cells versus matched vehicle-treated cells', 'Drug-treated cells versus unrelated plants', 'Two unrelated cell types without treatment', 'Drug-treated cells measured without a control'],
        0,
        'A matched vehicle control helps isolate the effect of the drug from other experimental conditions.',
        'Experimental controls',
        'Evaluating candidate therapeutic compounds.',
        ['research', 'experimental-design']
    ],
    [
        'Why does increasing membrane surface area generally increase diffusion capacity?',
        ['It eliminates concentration gradients', 'It creates more area for molecular transport', 'It stops random molecular motion', 'It makes all molecules electrically neutral'],
        1,
        'With other factors held constant, a larger surface area allows more molecules to cross the membrane per unit time.',
        'Fickian diffusion',
        'Understanding lung gas exchange and membrane-based devices.',
        ['physiology', 'transport']
    ]
]);

add('science', 'advanced', [
    [
        'A drug reduces protein abundance without changing its mRNA level. Which hypothesis is most directly supported?',
        ['DNA replication has stopped', 'Transcription necessarily increased', 'All proteins are permanently inactive', 'Post-transcriptional regulation or altered protein turnover is involved'],
        3,
        'Unchanged mRNA with reduced protein abundance suggests mechanisms such as reduced translation or increased protein degradation.',
        'Post-transcriptional regulation',
        'Investigating targeted protein degradation and cellular signaling.',
        ['molecular-biology', 'protein-degradation']
    ],
    [
        'A treatment reduces a disease biomarker in cultured cells. What is the most scientifically justified conclusion?',
        ['The treatment is clinically proven', 'The result supports activity in the tested cellular model', 'The treatment is safe in every patient', 'The disease has been cured'],
        1,
        'Cellular experiments provide model-specific evidence. Animal studies and clinical trials may still be needed to establish safety and efficacy.',
        'Translational research',
        'Evaluating preclinical biomedical evidence.',
        ['research', 'clinical-translation']
    ],
    [
        'A receptor inhibitor reduces signaling, but a downstream pathway remains active. Which explanation should be investigated?',
        ['Alternative or compensatory signaling pathways', 'All signaling must be measurement error', 'The inhibitor necessarily increases receptor abundance', 'Cells cannot activate parallel pathways'],
        0,
        'Biological signaling networks can contain parallel pathways, feedback loops and compensatory mechanisms that maintain downstream activity.',
        'Systems biology',
        'Understanding therapeutic resistance and combination treatments.',
        ['cellular-signaling', 'systems-biology']
    ],
    [
        'Two nanoparticles have the same composition but different diameters. Why might their biological distributions differ?',
        ['Composition completely determines distribution', 'Diameter has no biological significance', 'Size can influence uptake, clearance and tissue penetration', 'Both must distribute identically'],
        2,
        'Particle size influences interactions with biological barriers, cellular uptake and clearance mechanisms.',
        'Structure-function relationships',
        'Optimizing nanoparticle design for therapeutic delivery.',
        ['nanotechnology', 'pharmacokinetics']
    ],
    [
        'A study finds a strong correlation between a biomarker and disease severity. What is required before concluding that the biomarker causes disease progression?',
        ['A larger correlation coefficient alone', 'Mechanistic or causal evidence addressing alternative explanations', 'A visually attractive graph', 'Removal of all statistical analysis'],
        1,
        'Correlation does not establish causation. Controlled interventions and mechanistic evidence can help distinguish causal effects from confounding.',
        'Causal inference',
        'Identifying meaningful therapeutic targets and interpreting biomedical research.',
        ['research-methodology', 'causality']
    ]
]);

// ==========================================
// DOMAIN 02: MATHEMATICS
// ==========================================

add('mathematics', 'beginner', [
    [
        'What is 15 percent of 200?',
        ['15', '20', '30', '45'], 2,
        'Multiply 200 by 0.15 to obtain 30.',
        'Percentages',
        'Calculating discounts and proportional changes.',
        ['arithmetic']
    ],
    [
        'Solve 3x + 5 = 20.',
        ['5', '3', '8', '15'], 0,
        'Subtract 5 from both sides and divide by 3.',
        'Linear equations',
        'Solving unknown quantities in practical models.',
        ['algebra']
    ],
    [
        'What is the arithmetic mean of 2, 4, 6 and 8?',
        ['4', '6', '8', '5'], 3,
        'The sum is 20. Dividing by four gives 5.',
        'Descriptive statistics',
        'Summarizing experimental measurements.',
        ['statistics']
    ],
    [
        'What is the probability of rolling a six on a fair six-sided die?',
        ['1/2', '1/6', '1/3', '5/6'], 1,
        'One of the six equally likely outcomes is a six.',
        'Basic probability',
        'Quantifying uncertainty.',
        ['probability']
    ],
    [
        'What is the area of a rectangle measuring 8 by 5 units?',
        ['13', '26', '40', '80'], 2,
        'Rectangle area equals length multiplied by width.',
        'Geometry',
        'Calculating physical dimensions and material requirements.',
        ['geometry']
    ]
]);

add('mathematics', 'intermediate', [
    [
        'What is the derivative of f(x) = 3x squared?',
        ['6x', '3x', '6', 'x cubed'], 0,
        'The power rule gives 3 multiplied by 2x.',
        'Differential calculus',
        'Modeling rates of change.',
        ['calculus']
    ],
    [
        'Two independent events have probabilities 0.4 and 0.5. What is the probability both occur?',
        ['0.9', '0.45', '0.1', '0.2'], 3,
        'Independent joint probabilities are multiplied.',
        'Independent probability',
        'Estimating combined system reliability.',
        ['probability']
    ],
    [
        'A population of 100 doubles every hour. How large is it after three hours?',
        ['300', '800', '600', '400'], 1,
        'Exponential growth gives 100 multiplied by 2 cubed.',
        'Exponential growth',
        'Modeling bacterial populations.',
        ['algebra', 'biology']
    ],
    [
        'Which statistic is generally most resistant to extreme outliers?',
        ['Mean', 'Range', 'Median', 'Maximum'], 2,
        'The median depends on ordered position rather than the magnitude of extreme values.',
        'Robust statistics',
        'Summarizing skewed income or clinical data.',
        ['statistics']
    ],
    [
        'A quantity decreases from 80 to 60. What is its percentage decrease?',
        ['25 percent', '20 percent', '33.3 percent', '75 percent'], 0,
        'The decrease is 20 divided by the original value of 80.',
        'Relative change',
        'Evaluating experimental treatment effects.',
        ['arithmetic', 'analysis']
    ]
]);

add('mathematics', 'advanced', [
    [
        'A disease affects 1 percent of a population. A test has 90 percent sensitivity and 95 percent specificity. Approximately what proportion of positive results are true positives?',
        ['90 percent', '95 percent', '50 percent', '15.4 percent'], 3,
        'Bayes theorem gives 0.009 divided by 0.009 plus 0.0495, approximately 0.154.',
        'Bayesian inference',
        'Interpreting diagnostic screening results.',
        ['bayes', 'medicine']
    ],
    [
        'Why does increasing sample size generally reduce the standard error of a sample mean?',
        ['Population variance always becomes zero', 'Standard error scales inversely with the square root of sample size', 'The sample mean becomes exactly correct', 'All observations become identical'], 1,
        'For independent observations with finite variance, standard error is sigma divided by the square root of n.',
        'Sampling distributions',
        'Planning statistically informative experiments.',
        ['statistics', 'research']
    ],
    [
        'Which condition identifies a local minimum of a twice-differentiable function at an interior stationary point?',
        ['First derivative zero and second derivative positive', 'First derivative positive and second derivative zero', 'Both derivatives negative', 'Second derivative negative'], 0,
        'A positive second derivative at a stationary point indicates local upward curvature and a strict local minimum.',
        'Optimization',
        'Minimizing engineering costs and model loss functions.',
        ['calculus', 'optimization']
    ],
    [
        'What does a correlation coefficient near zero establish?',
        ['The variables are independent', 'The variables are identical', 'There is little linear association', 'There is no possible nonlinear relationship'], 2,
        'Pearson correlation measures linear association and can miss nonlinear relationships.',
        'Correlation analysis',
        'Interpreting complex experimental datasets.',
        ['statistics', 'data-analysis']
    ],
    [
        'Why can a model with very low training error perform poorly on new data?',
        ['Training error determines all future outcomes', 'It may have overfit noise in the training data', 'More parameters always improve generalization', 'Test data cannot be evaluated mathematically'], 1,
        'Overfitting occurs when a model captures training-specific noise instead of generalizable patterns.',
        'Statistical generalization',
        'Evaluating predictive models.',
        ['statistics', 'machine-learning']
    ]
]);

// ==========================================
// DOMAIN 03: LOGIC AND CRITICAL THINKING
// ==========================================

add('logic', 'beginner', [
    [
        'All mammals are animals. Whales are mammals. What follows?',
        ['All animals are whales', 'Whales are animals', 'Whales are not mammals', 'No conclusion follows'], 1,
        'Membership in a subset implies membership in its containing set.',
        'Deductive reasoning',
        'Constructing valid arguments.',
        ['deduction']
    ],
    [
        'Which is an empirical claim?',
        ['Blue is the best color', 'Everyone should enjoy music', 'Justice is beautiful', 'Water freezes near zero degrees Celsius at standard pressure'], 3,
        'An empirical claim can be evaluated through observation or measurement.',
        'Empirical evidence',
        'Distinguishing testable claims from preferences.',
        ['evidence']
    ],
    [
        'What is a premise?',
        ['A statement supporting a conclusion', 'A conclusion without evidence', 'A random question', 'An emotional reaction'], 0,
        'Premises provide reasons or evidence supporting an argument.',
        'Argument structure',
        'Evaluating academic and professional arguments.',
        ['reasoning']
    ],
    [
        'Which number continues the pattern 2, 4, 8, 16?',
        ['18', '24', '32', '64'], 2,
        'Each term is twice the preceding term.',
        'Pattern recognition',
        'Identifying relationships in sequences.',
        ['patterns']
    ],
    [
        'What does a contradiction involve?',
        ['Two supporting examples', 'Claims that cannot both be true in the same sense', 'A valid measurement', 'A personal preference'], 1,
        'Contradictory propositions cannot simultaneously be true under the same interpretation.',
        'Logical consistency',
        'Detecting incompatible requirements.',
        ['logic']
    ]
]);

add('logic', 'intermediate', [
    [
        'If P implies Q and P is true, what follows?',
        ['P is false', 'Q is false', 'Nothing follows', 'Q is true'], 3,
        'Modus ponens infers Q from P and the implication P implies Q.',
        'Modus ponens',
        'Applying conditional reasoning.',
        ['formal-logic']
    ],
    [
        'A person rejects an argument solely because they dislike its author. Which fallacy is involved?',
        ['Ad hominem', 'Modus tollens', 'Valid deduction', 'Controlled inference'], 0,
        'An ad hominem attacks the person rather than evaluating the argument.',
        'Informal fallacies',
        'Assessing debates and public discourse.',
        ['fallacies']
    ],
    [
        'A survey about student satisfaction includes only volunteers from one highly satisfied club. What is the main concern?',
        ['Arithmetic overflow', 'Perfect representation', 'Selection bias', 'Logical contradiction'], 2,
        'The sample may systematically differ from the wider student population.',
        'Sampling bias',
        'Designing representative surveys.',
        ['bias', 'research']
    ],
    [
        'Someone searches only for evidence supporting an existing belief. What is this tendency?',
        ['Randomization', 'Confirmation bias', 'Deductive validity', 'Independent replication'], 1,
        'Confirmation bias favors information consistent with existing beliefs.',
        'Cognitive bias',
        'Improving research and decision-making.',
        ['psychology', 'bias']
    ],
    [
        'If P implies Q and Q is false, which conclusion is valid?',
        ['P is false', 'P is true', 'Q is true', 'P and Q are equivalent'], 0,
        'Modus tollens infers not P from P implies Q and not Q.',
        'Modus tollens',
        'Testing hypotheses and conditional claims.',
        ['formal-logic']
    ]
]);

add('logic', 'advanced', [
    [
        'If P implies Q and Q is true, why is concluding P invalid?',
        ['Q cannot be true', 'P must always be false', 'Other conditions may also produce Q', 'All implications are contradictions'], 2,
        'Affirming the consequent is invalid because Q may occur without P.',
        'Affirming the consequent',
        'Avoiding incorrect causal diagnoses.',
        ['formal-logic']
    ],
    [
        'A hypothesis explains every possible outcome after it occurs but predicts no observation that could contradict it. What is the main scientific concern?',
        ['It lacks falsifiability', 'It is necessarily mathematically false', 'It is too precise', 'It has too many controls'], 0,
        'A hypothesis that cannot be contradicted by observations is difficult to test empirically.',
        'Falsifiability',
        'Evaluating scientific hypotheses.',
        ['philosophy-of-science']
    ],
    [
        'Ice cream sales and swimming accidents both increase in summer. What is a plausible alternative to a direct causal relationship?',
        ['The measurements must be identical', 'Accidents necessarily cause ice cream sales', 'Correlation proves direct causation', 'Warm weather influences both variables'], 3,
        'A common cause can generate an association between otherwise unrelated outcomes.',
        'Confounding variables',
        'Interpreting observational evidence.',
        ['causality']
    ],
    [
        'Two competing explanations fit the same evidence. What is the strongest next step?',
        ['Choose the more popular explanation', 'Design a test with different predictions under each explanation', 'Accept both as proven', 'Discard all evidence'], 1,
        'Discriminating predictions allow evidence to distinguish competing hypotheses.',
        'Hypothesis discrimination',
        'Designing informative experiments.',
        ['scientific-reasoning']
    ],
    [
        'A decision has uncertain outcomes and different costs. Which approach best supports rational comparison?',
        ['Ignore low-probability outcomes', 'Choose the most familiar option', 'Compare probabilities, consequences and relevant preferences', 'Assume all outcomes are equally valuable'], 2,
        'Decision analysis combines uncertainty with the consequences and values associated with outcomes.',
        'Decision theory',
        'Evaluating strategic and engineering trade-offs.',
        ['decision-making']
    ]
]);

// ==========================================
// DOMAIN 03: LOGIC AND CRITICAL THINKING
// ==========================================







// ==========================================
// DOMAIN 04: TECHNOLOGY
// ==========================================

add('technology', 'beginner', [
    [
        'What does CPU stand for?',
        ['Central Processing Unit', 'Computer Power Utility', 'Central Program User', 'Control Peripheral Unit'], 0,
        'The CPU executes instructions and performs computational operations.',
        'Computer architecture',
        'Understanding computing hardware.',
        ['computing']
    ],
    [
        'Which language primarily defines the structure of a web page?',
        ['CSS', 'Python', 'HTML', 'SQL'], 2,
        'HTML describes the semantic structure and content of web documents.',
        'Web development',
        'Building websites and applications.',
        ['web']
    ],
    [
        'What is the primary purpose of a database?',
        ['Increase screen brightness', 'Store and retrieve organized data', 'Replace all processors', 'Generate electricity'], 1,
        'Databases organize information for storage, retrieval and management.',
        'Data management',
        'Building information systems.',
        ['databases']
    ],
    [
        'What is an algorithm?',
        ['A physical monitor', 'An internet account', 'A random hardware fault', 'A defined procedure for solving a problem'], 3,
        'An algorithm specifies steps that transform inputs into intended outputs.',
        'Computational thinking',
        'Automating problem-solving.',
        ['algorithms']
    ],
    [
        'What is the purpose of Git?',
        ['Track changes to project files', 'Design computer processors', 'Increase internet speed', 'Replace programming languages'], 0,
        'Git records project changes and supports version history and collaboration.',
        'Version control',
        'Managing software development.',
        ['git']
    ]
]);

add('technology', 'intermediate', [
    [
        'Which task is an example of supervised machine learning?',
        ['Grouping unlabeled observations', 'Predicting disease status using labeled examples', 'Randomly deleting records', 'Sorting files alphabetically'], 1,
        'Supervised learning uses examples with known target labels or values.',
        'Supervised learning',
        'Developing predictive classification systems.',
        ['ai', 'machine-learning']
    ],
    [
        'What is the purpose of automated unit testing?',
        ['Guarantee that software has no possible bugs', 'Replace all integration testing', 'Check the behavior of individual software components', 'Increase file size'], 2,
        'Unit tests evaluate defined behaviors of isolated components.',
        'Software testing',
        'Validating application logic before deployment.',
        ['testing']
    ],
    [
        'Why should a private API key not be embedded in browser JavaScript?',
        ['JavaScript cannot contain strings', 'API keys prevent styling', 'Browsers cannot communicate with servers', 'Users can inspect client-side code and recover the key'], 3,
        'Client-side resources are accessible to users, so embedded secrets cannot remain confidential.',
        'Application security',
        'Protecting credentials in web applications.',
        ['security', 'web']
    ],
    [
        'What does browser localStorage provide?',
        ['Persistent origin-specific client-side storage', 'A guaranteed encrypted cloud database', 'Unlimited server memory', 'Automatic cross-device synchronization'], 0,
        'LocalStorage retains string-based data for a browser origin across sessions unless cleared or restricted.',
        'Client-side persistence',
        'Saving local application preferences and progress.',
        ['web', 'storage']
    ],
    [
        'What is a common purpose of separating application logic from interface code?',
        ['Eliminate the need for testing', 'Improve modularity and maintainability', 'Prevent users from interacting', 'Make all files identical'], 1,
        'Separation of concerns reduces coupling and supports independent testing and maintenance.',
        'Software architecture',
        'Developing scalable applications.',
        ['architecture']
    ]
]);

add('technology', 'advanced', [
    [
        'What distinguishes Bayesian Knowledge Tracing from a simple cumulative quiz score?',
        ['It never uses learner responses', 'It requires a large language model', 'It estimates latent mastery using probabilistic updates', 'It guarantees exact knowledge measurement'], 2,
        'BKT updates an estimated hidden knowledge state using observed responses and model parameters.',
        'Probabilistic learner modeling',
        'Building adaptive educational systems.',
        ['ai', 'bkt']
    ],
    [
        'Why should model performance be evaluated using data not used for training?',
        ['To estimate generalization to unseen examples', 'To guarantee perfect predictions', 'To remove all uncertainty', 'To increase training accuracy automatically'], 0,
        'Held-out evaluation helps reveal whether learned patterns generalize beyond the training examples.',
        'Model validation',
        'Evaluating AI reliability.',
        ['machine-learning', 'evaluation']
    ],
    [
        'A medical classifier has high overall accuracy but misses most rare disease cases. What should be examined?',
        ['Only the model file size', 'Only training duration', 'Only the programming language', 'Class-specific sensitivity and other relevant performance metrics'], 3,
        'Overall accuracy can conceal poor minority-class performance when classes are imbalanced.',
        'Class imbalance',
        'Evaluating medical AI systems.',
        ['ai', 'healthcare']
    ],
    [
        'What is a key limitation of using fixed, uncalibrated BKT parameters?',
        ['The algorithm cannot perform arithmetic', 'Estimated mastery may not reflect actual learner knowledge accurately', 'All questions must have identical wording', 'The model cannot process correct responses'], 1,
        'Uncalibrated learning, guessing and slipping probabilities can produce poorly calibrated mastery estimates.',
        'Model calibration',
        'Improving educational AI through empirical validation.',
        ['bkt', 'modeling']
    ],
    [
        'Why might a modular application be easier to extend than a tightly coupled implementation?',
        ['Modules eliminate all defects', 'Modules never exchange information', 'Well-defined interfaces limit the effects of internal changes', 'Modular applications require no documentation'], 2,
        'Stable interfaces reduce dependencies between implementation details of separate components.',
        'Modular system design',
        'Scaling software without unnecessary rewrites.',
        ['architecture', 'engineering']
    ]
]);

// ==========================================
// DOMAIN 05: BUSINESS AND ECONOMICS
// ==========================================

add('business', 'beginner', [
    [
        'What is revenue?',
        ['Total income from sales before expenses', 'Profit after all expenses', 'Only employee wages', 'Only borrowed money'], 0,
        'Revenue represents income generated from business activities before deducting related expenses.',
        'Revenue',
        'Understanding business performance.',
        ['accounting']
    ],
    [
        'What is opportunity cost?',
        ['The total amount of money available', 'A government tax', 'The value of the best alternative forgone', 'An unavoidable accounting error'], 2,
        'Choosing one alternative means sacrificing the benefits of another.',
        'Opportunity cost',
        'Allocating limited resources.',
        ['economics']
    ],
    [
        'What generally happens to quantity demanded when price increases, other factors held constant?',
        ['It always doubles', 'It generally decreases', 'It becomes unlimited', 'It cannot change'], 1,
        'The law of demand describes the usual inverse relationship between price and quantity demanded.',
        'Law of demand',
        'Understanding consumer behavior.',
        ['microeconomics']
    ],
    [
        'What is a fixed cost within a relevant operating range?',
        ['A cost that changes with every unit sold', 'A cost that is always zero', 'Total revenue', 'A cost that does not vary with output over that range'], 3,
        'Fixed costs remain relatively constant across a specified range of production.',
        'Cost structure',
        'Planning business operations.',
        ['accounting']
    ],
    [
        'What is market segmentation?',
        ['Dividing a market into groups with shared characteristics', 'Eliminating every customer', 'Increasing every price equally', 'Merging all competitors'], 0,
        'Segmentation identifies groups with similar needs or behaviors.',
        'Market segmentation',
        'Designing targeted marketing strategies.',
        ['marketing']
    ]
]);

add('business', 'intermediate', [
    [
        'A product sells for 50 dollars and has a variable cost of 30 dollars. What is its contribution margin per unit?',
        ['80 dollars', '30 dollars', '20 dollars', '50 dollars'], 2,
        'Contribution margin equals selling price minus variable cost.',
        'Contribution margin',
        'Evaluating product economics.',
        ['accounting']
    ],
    [
        'Fixed costs are 1000 dollars and contribution margin is 20 dollars per unit. What is the break-even sales volume?',
        ['20 units', '50 units', '100 units', '1000 units'], 1,
        'Break-even volume equals fixed costs divided by contribution margin per unit.',
        'Break-even analysis',
        'Planning business viability.',
        ['finance']
    ],
    [
        'What is a common advantage of international franchising for a franchisor?',
        ['Complete elimination of business risk', 'Guaranteed identical consumer preferences', 'No need for quality standards', 'Expansion using franchisees and their local resources'], 3,
        'Franchising can support expansion by combining an established business model with franchisee capital and local knowledge.',
        'International franchising',
        'Designing international expansion strategies.',
        ['international-business']
    ],
    [
        'A firm buys components abroad because another country produces them at a lower opportunity cost. Which principle applies?',
        ['Comparative advantage', 'Absolute monopoly', 'Price discrimination', 'Market saturation'], 0,
        'Comparative advantage arises from lower relative opportunity cost.',
        'Comparative advantage',
        'Understanding international sourcing.',
        ['trade']
    ],
    [
        'A company reports a profit but cannot pay suppliers on time. Which issue is most directly indicated?',
        ['Excessive market segmentation', 'Guaranteed insolvency', 'A cash flow or liquidity problem', 'Zero sales revenue'], 2,
        'Accounting profit does not necessarily mean sufficient cash is available when obligations become due.',
        'Liquidity management',
        'Managing working capital.',
        ['finance']
    ]
]);

add('business', 'advanced', [
    [
        'A company must choose between centralized production and local production in several markets. What is the central strategic trade-off?',
        ['Whether accounting exists', 'Scale efficiencies versus local responsiveness', 'Whether customers use money', 'Whether every market is identical'], 1,
        'Centralization can support economies of scale, while local operations may improve responsiveness to regional needs.',
        'Global integration and local responsiveness',
        'Designing multinational operating strategies.',
        ['international-business', 'strategy']
    ],
    [
        'Why should an irreversible past expenditure generally be excluded from a forward-looking project decision?',
        ['It always generates revenue', 'It is automatically refunded', 'It eliminates future risk', 'It cannot be changed by the current decision'], 3,
        'Sunk costs are unrecoverable and should not determine choices between future alternatives.',
        'Sunk cost reasoning',
        'Evaluating whether to continue a project.',
        ['decision-making']
    ],
    [
        'A platform becomes more useful as more participants join. What mechanism is illustrated?',
        ['Network effects', 'Depreciation', 'Fixed exchange rates', 'Perfect competition'], 0,
        'Network effects occur when participation increases the value of a product or service to other users.',
        'Network economics',
        'Understanding digital platform growth.',
        ['strategy', 'technology']
    ],
    [
        'A business earns a high margin but faces low barriers to entry. What long-term risk should it consider?',
        ['Competition is legally impossible', 'Margins must increase forever', 'New competitors may erode its profitability', 'Demand necessarily becomes zero'], 2,
        'Attractive profits can encourage entry when barriers are low, increasing competitive pressure.',
        'Competitive strategy',
        'Evaluating sustainable competitive advantage.',
        ['strategy']
    ],
    [
        'A company introduces an AI system that reduces labor costs but increases error-related losses. How should its economic impact be assessed?',
        ['Consider labor savings only', 'Compare total incremental benefits and costs, including risk', 'Assume AI always improves profit', 'Ignore quality-related consequences'], 1,
        'Economic evaluation should consider all relevant incremental consequences, not a single favorable metric.',
        'Cost-benefit analysis',
        'Evaluating AI adoption in organizations.',
        ['economics', 'ai']
    ]
]);

// ==========================================
// DOMAIN 06: HUMANITIES AND SOCIAL SCIENCES
// ==========================================

add('humanities', 'beginner', [
    [
        'What does ethics primarily examine?',
        ['Chemical reaction rates', 'Principles of right and wrong conduct', 'Computer memory capacity', 'Planetary distances'], 1,
        'Ethics examines moral principles, responsibilities and judgments about conduct.',
        'Moral philosophy',
        'Evaluating personal and professional decisions.',
        ['ethics']
    ],
    [
        'Which is an example of a primary historical source?',
        ['A modern textbook summary', 'A fictional adaptation', 'A recent review article', 'A diary written during the historical event'], 3,
        'Primary sources provide direct evidence from the period or event being studied.',
        'Historical evidence',
        'Conducting historical research.',
        ['history']
    ],
    [
        'What is sociology primarily concerned with?',
        ['Society and social relationships', 'Atomic particles', 'Planetary motion', 'Chemical synthesis'], 0,
        'Sociology studies social structures, institutions and interactions.',
        'Social structures',
        'Understanding communities and institutions.',
        ['sociology']
    ],
    [
        'What is cultural diversity?',
        ['The absence of all traditions', 'Identical beliefs among all people', 'The presence of varied cultural practices and identities', 'A single universal language'], 2,
        'Cultural diversity describes variation in cultural identities, practices and perspectives.',
        'Cultural diversity',
        'Supporting intercultural communication.',
        ['culture']
    ],
    [
        'What is empathy?',
        ['Agreeing with every opinion', 'Understanding or sharing another persons perspective or feelings', 'Ignoring other people', 'Memorizing historical dates'], 1,
        'Empathy involves understanding another persons experiences or emotional perspective.',
        'Social cognition',
        'Improving interpersonal communication.',
        ['psychology']
    ]
]);

add('humanities', 'intermediate', [
    [
        'A researcher interprets an unfamiliar cultural practice within its own social context. Which approach is illustrated?',
        ['Ethnocentrism', 'Biological determinism', 'Random sampling', 'Cultural relativism as an analytical approach'], 3,
        'Cultural relativism seeks to understand practices within their cultural context rather than judging them solely by external standards.',
        'Cultural interpretation',
        'Conducting intercultural research.',
        ['anthropology']
    ],
    [
        'Which ethical principle is most directly supported by informed consent?',
        ['Respect for autonomy', 'Profit maximization', 'Social conformity', 'Technological efficiency'], 0,
        'Informed consent supports voluntary decisions based on relevant information.',
        'Autonomy',
        'Protecting research participants and patients.',
        ['bioethics']
    ],
    [
        'A policy disproportionately affects a disadvantaged community despite being written in neutral language. What should be examined?',
        ['Only the font used', 'Only the authors intentions', 'The policys distributional effects', 'Only the length of the document'], 2,
        'Evaluating actual outcomes can reveal unequal effects that are not apparent from formal wording.',
        'Social equity',
        'Assessing public policy consequences.',
        ['policy', 'society']
    ],
    [
        'Why should historians compare multiple independent sources?',
        ['To guarantee every source agrees', 'To corroborate evidence and identify conflicting perspectives', 'To eliminate all interpretation', 'To avoid examining context'], 1,
        'Comparing sources helps assess credibility, context and consistency.',
        'Source triangulation',
        'Evaluating historical claims.',
        ['history', 'research']
    ],
    [
        'A person changes their public behavior because of perceived group expectations. Which concept is most relevant?',
        ['Social conformity', 'Genetic mutation', 'Market equilibrium', 'Thermal expansion'], 0,
        'Conformity involves adjusting behavior or expressed beliefs in response to group influence.',
        'Social influence',
        'Understanding group decision-making.',
        ['social-psychology']
    ]
]);

add('humanities', 'advanced', [
    [
        'An AI hiring system reproduces disadvantages present in historical hiring records. What is the most appropriate interpretation?',
        ['Algorithms cannot reflect social conditions', 'Historical records are always fair', 'Data-driven systems can reproduce historical bias', 'All automated decisions are necessarily unbiased'], 2,
        'Models trained on historical data can learn patterns reflecting existing institutional and social inequalities.',
        'Algorithmic fairness',
        'Evaluating responsible AI deployment.',
        ['ai-ethics', 'society']
    ],
    [
        'A medical intervention may benefit many people but conflicts with one competent patients informed refusal. Which ethical tension is illustrated?',
        ['Revenue versus fixed costs', 'Beneficence or collective welfare versus individual autonomy', 'Memory versus computation', 'Supply versus demand'], 1,
        'Promoting beneficial outcomes can conflict with respecting an individuals voluntary decisions.',
        'Ethical pluralism',
        'Analyzing biomedical ethics dilemmas.',
        ['bioethics']
    ],
    [
        'A historical document contains valuable information but was written to promote a political agenda. How should it be evaluated?',
        ['Accept every claim literally', 'Discard it without examination', 'Treat it as entirely objective', 'Analyze its purpose, context, evidence and possible bias'], 3,
        'A biased source can remain informative when its claims and context are critically examined.',
        'Source criticism',
        'Evaluating historical and contemporary information.',
        ['history', 'critical-thinking']
    ],
    [
        'Why might a technological innovation increase inequality even when average productivity improves?',
        ['Benefits and access may be distributed unevenly', 'Productivity always guarantees equal income', 'Technology cannot affect institutions', 'Every person necessarily receives identical benefits'], 0,
        'Aggregate improvements can coexist with unequal distribution of benefits, costs and opportunities.',
        'Distributional consequences',
        'Evaluating the social impact of technology.',
        ['technology', 'economics']
    ],
    [
        'Which approach best evaluates an educational AI system intended for diverse learners?',
        ['Measure engagement alone', 'Assume every learner has identical needs', 'Assess learning outcomes, accessibility, fairness and privacy', 'Evaluate only the visual interface'], 2,
        'Educational technology should be assessed across pedagogical, ethical and practical dimensions.',
        'Responsible educational technology',
        'Designing inclusive adaptive learning systems.',
        ['education', 'ai-ethics']
    ]
]);

// ==========================================
// PUBLIC DATABASE INTERFACE
// ==========================================

export const CHALLENGES = Object.freeze([...bank]);

export function getChallengesByDomain(domain) {
    return CHALLENGES.filter(
        challenge => challenge.domain === domain
    );
}

export function getChallengesByDifficulty(difficulty) {
    return CHALLENGES.filter(
        challenge => challenge.difficulty === difficulty
    );
}

export function getChallengeById(id) {
    return CHALLENGES.find(
        challenge => challenge.id === id
    ) ?? null;
}

export function getChallengeCount() {
    return CHALLENGES.length;
}
