require('dotenv').config();
const mongoose = require('mongoose');

// Inline models for seed script (avoids circular deps)
const Test = require('./models/Test');

const READING_TESTS = [
  {
    skill: 'reading',
    title: 'The Future of Renewable Energy',
    difficulty: 'medium',
    timeLimit: 20,
    passage: `The global shift toward renewable energy sources has accelerated dramatically over the past decade. Solar and wind power, once considered expensive alternatives to fossil fuels, have now become the cheapest sources of electricity in history in many regions.

Solar photovoltaic (PV) panels have seen their costs fall by over 89% since 2010, while wind turbine technology continues to improve in efficiency and capacity. Countries like Denmark regularly generate over 50% of their electricity from wind alone, and Germany's "Energiewende" (energy transition) policy has made it a model for others to follow.

Despite this progress, the transition faces significant challenges. Energy storage remains a major obstacle; the sun does not always shine and the wind does not always blow. Battery technology, though improving rapidly—with lithium-ion battery costs dropping by 97% since 1991—still cannot economically store electricity at the scale needed for entire national grids.

Grid infrastructure also requires massive investment. Electricity generated in remote wind farms or solar parks must be transported to population centers, often requiring new long-distance transmission lines. In many developing nations, the grid itself is unreliable or non-existent, paradoxically making off-grid renewable solutions particularly attractive.

The geopolitical implications are profound. Nations that currently depend on oil and gas exports face uncertain economic futures. Conversely, countries rich in sunshine and open land—parts of Africa, the Middle East, and South America—may find themselves as future "energy superpowers" exporting clean electricity or green hydrogen to energy-hungry industrialized nations.

Behavioral change among consumers and businesses will also be essential. Buildings account for nearly 40% of global energy consumption. Retrofitting existing buildings with insulation and smart systems, combined with the shift to heat pumps and electric cooking, represents one of the most impactful yet underappreciated aspects of the energy transition.`,
    readingQuestions: [
      { questionNumber: 1, type: 'mcq', question: 'How much have solar PV panel costs fallen since 2010?', options: ['50%', '70%', '89%', '97%'], answer: '89%' },
      { questionNumber: 2, type: 'tfng', question: 'Denmark generates all of its electricity from wind power.', answer: 'False' },
      { questionNumber: 3, type: 'tfng', question: 'Battery costs have decreased significantly since 1991.', answer: 'True' },
      { questionNumber: 4, type: 'short_answer', question: 'What is the German word for "energy transition"?', answer: 'Energiewende' },
      { questionNumber: 5, type: 'tfng', question: 'Grid infrastructure investment is unnecessary for the energy transition.', answer: 'False' },
      { questionNumber: 6, type: 'mcq', question: 'What percentage of global energy consumption do buildings account for?', options: ['20%', '30%', '40%', '50%'], answer: '40%' },
      { questionNumber: 7, type: 'short_answer', question: 'What alternative to electricity might African and South American countries export?', answer: 'green hydrogen' },
    ],
  },
  {
    skill: 'reading',
    title: 'The Psychology of Decision Making',
    difficulty: 'hard',
    timeLimit: 20,
    passage: `Human decision-making is far less rational than economists once assumed. The work of psychologists Daniel Kahneman and Amos Tversky in the 1970s and 1980s fundamentally challenged the classical economic model of the "rational agent"—a being that consistently makes decisions to maximize its own utility using all available information.

Kahneman's landmark book "Thinking, Fast and Slow" popularized the distinction between System 1 and System 2 thinking. System 1 operates automatically and quickly, with little or no effort and no sense of voluntary control. It handles routine actions and rapid judgements—recognizing faces, understanding simple sentences, driving on an empty road. System 2, by contrast, allocates attention to effortful mental activities. It is slower, more deliberate, and handles complex calculations, comparing options, and making considered choices.

The critical insight is that System 1, for all its speed and efficiency, is prone to systematic biases. Anchoring bias leads people to rely too heavily on the first piece of information offered. Availability heuristic causes people to overestimate the likelihood of events that easily come to mind—leading, for example, to overestimating the danger of airplane travel compared with car travel. Confirmation bias leads individuals to seek information that confirms existing beliefs while ignoring contradictory evidence.

Loss aversion—perhaps the most influential finding—shows that losses loom larger than equivalent gains. Losing £100 typically causes twice as much psychological pain as gaining £100 causes pleasure. This asymmetry has profound implications for everything from stock market behavior to how doctors frame treatment options to patients.

Organizations have applied these insights through "nudge theory," pioneered by Richard Thaler and Cass Sunstein. By restructuring the environment in which choices are made—the "choice architecture"—without restricting options, behavior can be predictably changed. Making organ donation an opt-out rather than opt-in system dramatically increases donation rates. Placing healthy food at eye level in cafeterias increases healthy choices without banning unhealthy alternatives.`,
    readingQuestions: [
      { questionNumber: 1, type: 'mcq', question: 'Which psychologists challenged the rational agent model?', options: ['Thaler and Sunstein', 'Kahneman and Tversky', 'Freud and Jung', 'Milgram and Zimbardo'], answer: 'Kahneman and Tversky' },
      { questionNumber: 2, type: 'tfng', question: 'System 1 thinking requires significant conscious effort.', answer: 'False' },
      { questionNumber: 3, type: 'short_answer', question: 'What is the term for relying too heavily on the first piece of information offered?', answer: 'Anchoring bias' },
      { questionNumber: 4, type: 'tfng', question: 'People typically experience equal psychological impact from gains and losses.', answer: 'False' },
      { questionNumber: 5, type: 'mcq', question: 'What do Thaler and Sunstein call the restructuring of choice environments?', options: ['Behavioral economics', 'Nudge theory', 'Rational choice theory', 'Loss aversion'], answer: 'Nudge theory' },
      { questionNumber: 6, type: 'tfng', question: 'Opt-out organ donation systems increase donation rates.', answer: 'True' },
    ],
  },
];

const WRITING_TESTS = [
  {
    skill: 'writing',
    title: 'Task 2: Technology and Social Isolation',
    difficulty: 'medium',
    timeLimit: 40,
    writingTask: {
      taskNumber: 2,
      prompt: 'Some people believe that modern technology is making people more socially isolated. Others argue that technology helps people connect with each other. Discuss both views and give your own opinion.',
      wordLimit: 250,
      sampleAnswer: 'In the digital age, the relationship between technology and social connection has become increasingly complex. While some argue that smartphones and social media are fragmenting human relationships, others contend that these tools have unprecedentedly expanded our ability to connect across distances...',
    },
  },
  {
    skill: 'writing',
    title: 'Task 2: Environmental Responsibility',
    difficulty: 'medium',
    timeLimit: 40,
    writingTask: {
      taskNumber: 2,
      prompt: 'It is the responsibility of individuals, not governments, to protect the environment. To what extent do you agree or disagree with this statement?',
      wordLimit: 250,
      sampleAnswer: 'The question of who bears primary responsibility for environmental protection is one of the most pressing debates of our era...',
    },
  },
  {
    skill: 'writing',
    title: 'Task 1: Bar Chart — Energy Consumption',
    difficulty: 'medium',
    timeLimit: 20,
    writingTask: {
      taskNumber: 1,
      prompt: 'The bar chart below shows the average energy consumption per person in five countries in 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
      wordLimit: 150,
      sampleAnswer: 'The bar chart illustrates the average per capita energy consumption across five nations in 2020. Overall, Iceland stands out as the highest consumer, while Spain records the lowest usage among the countries shown...',
    },
  },
  {
    skill: 'writing',
    title: 'Task 2: University Education',
    difficulty: 'hard',
    timeLimit: 40,
    writingTask: {
      taskNumber: 2,
      prompt: 'In many countries, a growing number of people choose to study at universities abroad. Why do people study abroad? Is this a positive or negative development?',
      wordLimit: 250,
    },
  },
  {
    skill: 'writing',
    title: 'Task 2: Urbanization',
    difficulty: 'easy',
    timeLimit: 40,
    writingTask: {
      taskNumber: 2,
      prompt: 'More and more people are moving to cities. What problems does this cause and how can these problems be solved?',
      wordLimit: 250,
    },
  },
];

const SPEAKING_TESTS = [
  {
    skill: 'speaking',
    title: 'Part 2: A Place You Would Like to Visit',
    difficulty: 'medium',
    timeLimit: 2,
    speakingTopic: {
      part: 2,
      topic: 'Travel and Places',
      cueCard: `Describe a place you would like to visit in the future.
You should say:
- where it is
- why you want to go there
- what you would do there
- and explain why you have not visited it yet.`,
      followUpQuestions: [
        'Do you prefer domestic or international travel? Why?',
        'How has tourism changed in your country over the past decade?',
        'Do you think it is important for young people to travel? Why?',
      ],
    },
  },
  {
    skill: 'speaking',
    title: 'Part 2: A Skill You Would Like to Learn',
    difficulty: 'easy',
    timeLimit: 2,
    speakingTopic: {
      part: 2,
      topic: 'Skills and Learning',
      cueCard: `Describe a skill you would like to learn in the future.
You should say:
- what the skill is
- how you would learn it
- how long it would take to master
- and explain why you want to learn this skill.`,
      followUpQuestions: [
        'What skills are most valued in the modern workplace?',
        'Do you think it is too late to learn new skills after the age of 40?',
        'How has the internet changed the way people learn new skills?',
      ],
    },
  },
  {
    skill: 'speaking',
    title: 'Part 1: Daily Routine and Work',
    difficulty: 'easy',
    timeLimit: 1,
    speakingTopic: {
      part: 1,
      topic: 'Daily Life',
      cueCard: `Answer questions about your daily routine and work or studies.`,
      followUpQuestions: [
        'Can you describe a typical day in your life?',
        'Do you prefer working in the morning or the evening?',
        'How do you usually spend your weekends?',
        'What do you do to relax after a busy day?',
      ],
    },
  },
];

const LISTENING_TESTS = [
  {
    skill: 'listening',
    title: 'Section 1: Booking a Hotel',
    difficulty: 'easy',
    timeLimit: 10,
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // placeholder
    transcript: 'Receptionist: Good morning, Grand Hotel, how can I help you? Caller: Hello, I would like to book a room for three nights starting from the fifteenth of March...',
    listeningQuestions: [
      { questionNumber: 1, type: 'fill_blank', question: 'The caller wants to book a room for ___ nights.', answer: 'three' },
      { questionNumber: 2, type: 'fill_blank', question: 'The stay begins on the ___ of March.', answer: 'fifteenth' },
      { questionNumber: 3, type: 'mcq', question: 'What type of room does the caller prefer?', options: ['Single', 'Double', 'Suite', 'Twin'], answer: 'Double' },
      { questionNumber: 4, type: 'fill_blank', question: 'The hotel is located on ___ Street.', answer: 'Victoria' },
      { questionNumber: 5, type: 'mcq', question: 'How will the caller pay?', options: ['Cash', 'Credit card', 'Bank transfer', 'Cheque'], answer: 'Credit card' },
    ],
  },
  {
    skill: 'listening',
    title: 'Section 2: Community Announcement',
    difficulty: 'medium',
    timeLimit: 10,
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    transcript: 'Hello everyone, and welcome to the Riverside Community Center monthly update. This month we have several exciting events planned...',
    listeningQuestions: [
      { questionNumber: 1, type: 'fill_blank', question: 'The community center update is for the month of ___.', answer: 'monthly' },
      { questionNumber: 2, type: 'mcq', question: 'What is the main purpose of the announcement?', options: ['Report problems', 'Describe upcoming events', 'Request volunteers', 'Announce closures'], answer: 'Describe upcoming events' },
      { questionNumber: 3, type: 'fill_blank', question: 'The center is located near the ___ river.', answer: 'Riverside' },
      { questionNumber: 4, type: 'mcq', question: 'When does the yoga class begin?', options: ['Monday morning', 'Tuesday evening', 'Wednesday morning', 'Thursday evening'], answer: 'Wednesday morning' },
    ],
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing test data
    await Test.deleteMany({});
    console.log('🗑️  Cleared existing tests');

    // Insert all tests
    const allTests = [...READING_TESTS, ...WRITING_TESTS, ...SPEAKING_TESTS, ...LISTENING_TESTS];
    await Test.insertMany(allTests);
    console.log(`✅ Seeded ${allTests.length} tests:`);
    console.log(`   📖 Reading: ${READING_TESTS.length}`);
    console.log(`   ✍️  Writing: ${WRITING_TESTS.length}`);
    console.log(`   🎤 Speaking: ${SPEAKING_TESTS.length}`);
    console.log(`   🎧 Listening: ${LISTENING_TESTS.length}`);

    await mongoose.disconnect();
    console.log('✅ Done! Run "npm run dev" to start the server.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
}

seed();
