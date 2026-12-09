// Literal transcription checked against the scanned, printed pages 8–12.
// Keep source text, punctuation, numbering and block order unchanged.
// UI labels and response controls live in main.js, separate from book content.
export const pages = [
  {
    page: 8, title: 'Working life', unit: '1', blocks: [
      { type: 'image', src: 'working-life.webp', alt: 'Reconstruction work, Hassan II Mosque, Casablanca', presentation: 'hero' },
      { type: 'heading', text: '1 Working life' },
      { type: 'heading', text: 'BACKGROUND' },
      { type: 'exercise', number: '1', mode: 'written', instruction: 'You are going to watch a TED Talk by Mark Bezos called A life lesson from a volunteer firefighter. Read the text about the speaker and the talk. Then work in pairs and answer the questions.', questions: [
        { label: '1', text: 'What job did Mark Bezos have before and what jobs does he have now?' },
        { label: '2', text: 'How do people in the USA feel about firefighters?' },
        { label: '3', text: 'What motivates Mark Bezos?' },
      ] },
      { type: 'reading', heading: 'TEDTALKS', image: 'mark-bezos.webp', paragraphs: [
        'MARK BEZOS worked in advertising for many years and now works for a charity organization, Robin Hood, which fights poverty in New York City. He is also a volunteer firefighter in Westchester County, New York, where he lives. Firefighting is a highly respected job in the USA. Mark Bezos is continuously amazed and motivated by the acts of heroism – big and small – that he sees every day.',
        'Mark Bezos’s idea worth spreading is that every act of generosity matters – even the small ones.',
      ] },
    ],
  },
  {
    page: 9, title: 'KEY WORDS', unit: '1', blocks: [
      { type: 'image', src: 'reconstruction.webp', alt: 'Reconstruction work, Hassan II Mosque, Casablanca', caption: 'Reconstruction work, Hassan II Mosque, Casablanca', presentation: 'hero' },
      { type: 'heading', text: 'KEY WORDS' },
      { type: 'exercise', number: '2', mode: 'matching', instruction: 'Read the sentences (1–7). The words in bold are used in the TED Talk. First guess the meaning of the words. Then match the words with their definitions (a–g).', sentences: [
        { label: '1', text: 'Firefighting is his vocation. He wanted to be a firefighter from the age of twelve.', bold: 'vocation' },
        { label: '2', text: 'He was jealous of his colleague’s new office.', bold: 'jealous' },
        { label: '3', text: 'She’s the homeowner – it’s her house and she’s lived there for twenty years.', bold: 'homeowner' },
        { label: '4', text: 'Poor people can get meals from a local soup kitchen.', bold: 'soup kitchen' },
        { label: '5', text: 'In my job as a firefighter, I am witness to a lot of accidents.', bold: 'witness' },
        { label: '6', text: 'When the firefighters arrived, the kitchen was in flames.', bold: 'in flames' },
        { label: '7', text: 'My mother is a retired doctor, but she still works as a volunteer in an old people’s hospital.', bold: 'volunteer' },
      ], definitions: [
        { label: 'a', text: 'someone who does a job for no pay' },
        { label: 'b', text: 'on fire' },
        { label: 'c', text: 'a person who owns a house or flat' },
        { label: 'd', text: 'a job or career that you feel fits your aims in life' },
        { label: 'e', text: 'feel negatively about someone who has something you want' },
        { label: 'f', text: 'someone who sees an event' },
        { label: 'g', text: 'a place where free food is served to people in need' },
      ] },
      { type: 'heading', text: 'AUTHENTIC LISTENING SKILLS', subtitle: 'Dealing with new vocabulary' },
      { type: 'box', paragraphs: ['When you listen to authentic speech, you will hear many new vocabulary items. Don’t try to understand every word.'], bullets: [
        'Listen for words that are stressed.',
        'Listen for words that the speaker repeats.',
        'Stay relaxed and keep listening.',
      ] },
      { type: 'exercise', number: '3a', mode: 'word-mark', media: '1', instruction: 'Look at the Authentic listening skills box. Listen to three sentences from the TED Talk. Underline the words that are repeated and circle the words that are stressed.', questions: [
        { label: '1', text: 'Back in New York, I am the head of development for a non-profit called Robin Hood.' },
        { label: '2', text: 'When I’m not fighting poverty, I’m fighting fires as the assistant captain of a volunteer fire company.' },
        { label: '3', text: 'Now in our town, where the volunteers supplement a highly skilled career staff, you have to get to the fire scene pretty early to get in on any action.' },
      ] },
      { type: 'exercise', number: '3b', mode: 'word-mark', media: '2', instruction: 'Read sentence 4. Which words will be stressed? Which words are repeated? Then listen and check.', questions: [
        { label: '4', text: 'I am witness to acts of generosity and kindness on a monumental scale ... but I’m also witness to acts of grace and courage on an individual basis.' },
      ] },
    ],
  },
  {
    page: 10, title: 'A life lesson from a volunteer firefighter', unit: '1.1', blocks: [
      { type: 'image', src: 'ted-stage.webp', alt: 'Mark Bezos speaking on the TED stage', presentation: 'hero' },
      { type: 'heading', text: '1.1 A life lesson from a volunteer firefighter' },
      { type: 'heading', text: 'TEDTALKS' },
      { type: 'exercise', number: '1', mode: 'choice', media: '1.1', instruction: 'Mark Bezos tells a story about a time he went to help at a fire. Watch the TED Talk. Choose the lesson (a–c) that you think Mark Bezos wants us to learn.', options: [
        { label: 'a', text: 'We should always help our friends and family first.' },
        { label: 'b', text: 'Small acts of kindness are as important as big ones.' },
        { label: 'c', text: 'First be successful in your job and then go out and help others.' },
      ] },
      { type: 'exercise', number: '2', mode: 'written', instruction: 'Work in pairs. What example did Mark Bezos give to illustrate this lesson? Discuss with your partner.' },
      { type: 'exercise', number: '3', mode: 'paired-choice', media: '1.1', instruction: 'Watch the first part (0.00–1.06) of the talk again. Choose the correct option to make true sentences.', questions: [
        { label: '1', before: 'Mark Bezos is a ', options: ['professional', 'volunteer'], after: ' firefighter in his town.' },
        { label: '2', before: 'At his first fire he was the ', options: ['first', 'second'], after: ' volunteer to arrive.' },
        { label: '3', before: 'When Mark Bezos found the captain, he was speaking to ', options: ['another volunteer', 'the homeowner'], after: '.' },
        { label: '4', before: 'It was the middle of the ', options: ['day', 'night'], after: ' and it was raining.' },
      ] },
      { type: 'image', src: 'pronunciation-p10.webp', alt: 'Original North American and British English pronunciation notes for profit and gotten/got', presentation: 'note' },
    ],
  },
  {
    page: 11, title: 'A life lesson from a volunteer firefighter', unit: '1.1', blocks: [
      { type: 'exercise', number: '4', mode: 'cloze', media: '1.1', instruction: 'Read the sentences. Then watch the second part (1.06–2.46) of the talk again. Complete the sentences with one word per space.', questions: [
        { label: '1', text: 'The captain asked the other volunteer to rescue a ________ from inside the house.' },
        { label: '2', text: 'Mark Bezos felt ________ that the other volunteer could tell people he saved a living animal.' },
        { label: '3', text: 'The captain asked Mark Bezos to go into the house and ________ back some shoes.' },
        { label: '4', text: 'He carried the shoes back downstairs and gave them to the ________.' },
        { label: '5', text: 'A few weeks later, the homeowner sent a letter thanking the fire department, in particular for saving her ________.' },
      ] },
      { type: 'exercise', number: '5', mode: 'written', media: '1.1', instruction: 'Watch the third part (2.46 to the end) of the talk again. Answer the questions.', questions: [
        { label: '1', text: 'What has Mark Bezos learned about the acts of kindness and generosity that he sees?' },
        { label: '2', text: 'Mark Bezos’s two-word message for his audience is ‘Don’t ________.’ What does he mean by this?' },
        { label: '3', text: 'What is one example of the kind of help we can give to others?' },
      ] },
      { type: 'exercise', number: '6', mode: 'written', instruction: 'Work in pairs. Discuss other ways that people can help their communities. What could you do?' },
      { type: 'heading', text: 'VOCABULARY IN CONTEXT' },
      { type: 'exercise', number: '7', mode: 'written', media: '1.2', instruction: 'Watch the clips from the TED Talk. Choose the correct meaning of the words.' },
      { type: 'exercise', number: '8', mode: 'written', instruction: 'Work in pairs. Complete the sentences in your own words.', questions: [
        { label: '1', text: 'There’s a pretty good chance that next year I will ...' },
        { label: '2', text: 'I’m pretty much done ... (-ing) ...' },
        { label: '3', text: 'The three things that matter most to me are ...' },
      ] },
      { type: 'heading', text: 'CRITICAL THINKING', subtitle: 'How a message is delivered' },
      { type: 'exercise', number: '9', mode: 'choice', instruction: 'Work in pairs. Read the conclusion or ‘message’ of Mark Bezos’s talk. How did he get this message across? Choose the best answer (a–c).', quote: '‘Don’t wait until you make your first million to make a difference in somebody’s life. If you have something to give, give it now.’', options: [
        { label: 'a', text: 'with different examples' },
        { label: 'b', text: 'with visuals / pictures' },
        { label: 'c', text: 'with a simple story' },
      ] },
      { type: 'exercise', number: '10', mode: 'written', instruction: 'Read this comment* about the TED Talk. Then discuss the questions.', questions: [
        { label: '1', text: 'What does the viewer like about the way Mark Bezos delivered his message?' },
        { label: '2', text: 'Do you agree with her?' },
      ], support: { heading: 'Viewers’ comments', text: 'Rachel – I like this talk – a short, everyday story with a simple lesson. It was a small gift from Mark Bezos which could make a big difference in many people’s lives.', note: '*The comment was created for this activity.' } },
      { type: 'heading', text: 'PRESENTATION SKILLS', subtitle: 'Being authentic' },
      { type: 'exercise', number: '11', mode: 'written', instruction: 'Work in pairs. What kind of person do you think an audience most likes to see giving a presentation: a confident person, a knowledgeable person, a funny person, a sincere person? Of these qualities, which is most appealing to you, and why?' },
      { type: 'exercise', number: '12', mode: 'written', instruction: 'Look at the Presentation tips box. What kind of person does it suggest people like to listen to?' },
      { type: 'box', heading: 'TIPS', paragraphs: ['When you give a talk, it’s important to be yourself and for your personality to come through. Follow these steps:'], numbered: [
        'Write your talk yourself. Use words and expressions that you would normally use so that your words convey your personality.',
        'Speak from the heart. Talk about things that you know about and believe in.',
        'Don’t worry if you are nervous. An audience sometimes warms more to someone who is nervous than someone who is full of confidence. They want you to succeed.',
        'Relax your body. Try to move and gesture as you normally do.',
      ] },
      { type: 'exercise', number: '13', mode: 'written', media: '1.3', instruction: 'Watch the clip from the TED Talk. Then answer the questions.', questions: [
        { label: '1', text: "Does the audience ‘warm’ to Mark Bezos? How can you tell?" },
        { label: '2', text: 'Which points (1–4) from the Presentation tips box do you think Mark Bezos follows in his talk?' },
      ] },
      { type: 'exercise', number: '14', mode: 'written', instruction: 'You are going to give a two-minute mini-presentation. Make some brief notes to present what you do for a living or what you are studying. Explain some surprising things about your job or studies – what people may not know about it – and/or the aspects of your job or studies that you like or dislike.' },
      { type: 'exercise', number: '15', mode: 'written', instruction: 'Work in pairs. Give your presentation. Use the advice from the Presentation tips box and be yourself!' },
      { type: 'image', src: 'pronunciation-p11.webp', alt: 'Original North American and British English pronunciation notes for offer and opportunity', presentation: 'note' },
    ],
  },
  {
    page: 12, title: 'What makes a good job?', unit: '1.2', blocks: [
      { type: 'heading', text: '1.2 What makes a good job?' },
      { type: 'image', src: 'occupational-therapy.webp', alt: 'What do occupational therapists do? Where do occupational therapists work? Occupational therapy in numbers.', presentation: 'infographic', transcript: [
        'WHAT DO OCCUPATIONAL THERAPISTS DO?',
        '1 ASSIST people with injuries or disabilities',
        '2 HELP people to recover',
        '3 TRAIN people to do everyday tasks again',
        'WHERE DO OCCUPATIONAL THERAPISTS WORK?',
        'At the patient’s home',
        'At the therapist’s clinic/hospital',
        'OCCUPATIONAL THERAPY IN NUMBERS',
        'Number of occupational therapists in the UK 2015',
        '35,902',
        'Salary',
        '£21,388–£40,000',
        'Training time',
        '3 YEARS',
        'Average time in patients’ homes',
        '50%',
      ] },
      { type: 'heading', text: 'GRAMMAR', subtitle: 'Present simple' },
      { type: 'exercise', number: '1', mode: 'rank', instruction: 'Work in pairs. What makes a good job? Put the points (a–g) in order of importance for you. Then discuss your priorities.', items: [
        { label: 'a', text: 'a good salary' },
        { label: 'b', text: 'respect of others in society' },
        { label: 'c', text: 'job security' },
        { label: 'd', text: 'a low level of stress' },
        { label: 'e', text: 'a high level of training' },
        { label: 'f', text: 'the satisfaction of helping other people' },
        { label: 'g', text: 'a mental or physical challenge' },
      ] },
      { type: 'exercise', number: '2', mode: 'written', instruction: 'Look at the infographic. What do you think an occupational therapist helps patients to do? Give examples. Which of the points (a–g) in Exercise 1 do you think are true for this job?' },
      { type: 'exercise', number: '3', mode: 'written', media: '3', instruction: 'Listen to an occupational therapist talking about her job. Answer the questions.', questions: [
        { label: '1', text: 'What is the satisfying part of the job?' },
        { label: '2', text: 'What is the more routine part of the job?' },
        { label: '3', text: 'Do you like the sound of the job? Why? / Why not?' },
      ] },
      { type: 'exercise', number: '4', mode: 'written', instruction: 'Read the sentences (1–6) in the Grammar box. Answer the questions (a–d).', grammar: { heading: 'PRESENT SIMPLE', sentences: [
        '1 I work as an occupational therapist.',
        '2 The patient comes to your clinic.',
        '3 What do you do exactly?',
        '4 Does that give you a lot of satisfaction?',
        '5 I don’t spend all my time with patients.',
        '6 Who comes to see you at the clinic?',
      ], bold: ['work', 'comes', 'do you do', 'Does', 'don’t spend', 'Who comes'] }, questions: [
        { label: 'a', text: 'Do the verbs in bold describe a permanent or a temporary situation?' },
        { label: 'b', text: 'When does an affirmative verb have a final -s?' },
        { label: 'c', text: 'What is the auxiliary (not main) verb in questions and negative sentences?' },
        { label: 'd', text: 'What is the difference between question 3 and question 6?' },
      ], note: 'Check your answers on page 140 and do Exercises 1–2.' },
    ],
  },
];
