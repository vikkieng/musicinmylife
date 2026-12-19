// ============================================================
// DATA — all scenes, tasks, answers, hints, branching dialogue
// ============================================================
const QUEST = {
  title: "Music in My Life: The Concert Experience",
  maxTotal: 53,
  scenes: [
    // ============ SCENE 1 ============
    {
      id: 1,
      title: "Scene 1 · Pre-show: Music in My Life",
      video: "media/scene1.mp4",
      poster: "media/poster1.svg",
      vtt: "media/scene1.vtt",
      context: "Your guide is talking about music. Watch the video and complete the tasks below. You need <b>5/10</b> points to continue.",
      max: 10,
      tasks: [
        {
          type: "mcq", title: "Comprehension (1 pt each)",
          items: [
            { q: "What genre does the guide mention first?", opts: ["indie rock","techno","classical","pop"], a: 0, hint: "Watch 0:15 again." },
            { q: "According to the video, music helps people to…", opts: ["fall asleep quickly","cheer up and calm down","forget English words","cook dinner"], a: 1, hint: "Watch 0:30." },
            { q: "Which word means 'the words of a song'?", opts: ["voice","album","lyrics","genre"], a: 2, hint: "Watch 0:45." },
            { q: "How does the guide feel before a concert?", opts: ["bored","inspired","angry","sleepy"], a: 1, hint: "Watch 1:10." }
          ]
        },
        {
          type: "match", title: "Match the word to the description (1 pt each)",
          pairs: [
            { l: "indie rock", r: "a guitar-based music style" },
            { l: "techno", r: "electronic dance music" },
            { l: "classical", r: "music with orchestra and violins" },
            { l: "album", r: "a collection of songs" }
          ],
          extra: ["a type of ticket"]
        },
        {
          type: "gap", title: "Choose the correct phrase (1 pt each)",
          items: [
            { q: "When I feel stressed, I listen to music to ___.", opts: ["calm down","lose my voice","sell an album"], a: 0, hint: "Watch 0:30." },
            { q: "Her ___ is amazing — she sings so beautifully!", opts: ["lyrics","voice","genre"], a: 1, hint: "Watch 0:50." }
          ]
        }
      ]
    },

    // ============ SCENE 2 ============
    {
      id: 2,
      title: "Scene 2 · Entrance: I Lost My Ticket!",
      video: "media/scene2.mp4",
      poster: "media/poster2.svg",
      vtt: "media/scene2.vtt",
      context: "You lost your ticket! Talk to the volunteer at the info point. Be polite — your <b>loyalty</b> matters. You need <b>9/18</b> points to continue.",
      max: 18,
      tasks: [
        { type: "dialogue", title: "Branching dialogue (5 pts)" },
        { type: "reorder", title: "Put the dialogue lines in order (1 pt each)",
          lines: [
            "Volunteer: Hello! Can I see your ticket, please?",
            "Student: Oh no! My phone just died… I had an e-ticket.",
            "Volunteer: Don't worry. What's your full name?",
            "Student: My name is Alex Morgan.",
            "Volunteer: Great, I found your booking. Here's your replacement.",
            "Student: Thank you so much! You're a lifesaver!"
          ]
        },
        { type: "listen", title: "Listen and type what you hear (1 pt each)",
          items: [
            { q: "The volunteer's name is ___.", a: "emma" },
            { q: "The booking reference is ___.", a: "k47b" },
            { q: "Please show me your ___.", a: "id card" },
            { q: "The box office is next to the ___.", a: "cafe" }
          ]
        },
        { type: "error", title: "Find the mistake and choose the correction (1 pt each)",
          items: [
            { q: "I <b>lose</b> my ticket yesterday.", opts: ["lose","lost","losing"], a: 1, hint: "Past simple — watch 0:10." },
            { q: "Can you show me your <b>idea</b> card?", opts: ["idea","ID","iPad"], a: 1, hint: "Watch 0:40." },
            { q: "Please <b>cue</b> up behind the line.", opts: ["cue","queue","quite"], a: 1, hint: "Watch 0:55." }
          ]
        }
      ],
      dialogue: {
        steps: [
          {
            speaker: "vol", text: "Hi there! Can I see your ticket, please?",
            choices: [
              { t: "I'm terribly sorry, but my phone just died… Can you help me?", loyalty: 20, next: 1 },
              { t: "Let me in, I paid for it!", loyalty: -30, next: "fail" },
              { t: "What ticket? I don't need one.", loyalty: -20, next: "fail" }
            ]
          },
          {
            speaker: "vol", text: "No problem. What's your full name and booking reference?",
            choices: [
              { t: "My name is Alex Morgan. The reference is K47B.", loyalty: 20, next: 2 },
              { t: "I don't remember. Just let me in!", loyalty: -20, next: "fail" },
              { t: "Why do you need my name? It's secret.", loyalty: -15, next: "fail" }
            ]
          },
          {
            speaker: "vol", text: "Thanks, Alex. Can I see your ID card, please?",
            choices: [
              { t: "Sure, here you go.", loyalty: 15, next: 3 },
              { t: "No, I won't show it. It's private.", loyalty: -25, next: "fail" },
              { t: "What for? I'm in a hurry!", loyalty: -10, next: "fail" }
            ]
          },
          {
            speaker: "vol", text: "Perfect. I found your booking. Here's your replacement ticket.",
            choices: [
              { t: "Thank you so much! You're a lifesaver!", loyalty: 15, next: "win" },
              { t: "Finally! About time.", loyalty: -15, next: "win" },
              { t: "Whatever.", loyalty: -5, next: "win" }
            ]
          }
        ],
        failMsg: "The volunteer calls the supervisor. You cannot enter. Try again and be more polite!",
        winMsg: "Great! You got your replacement ticket. Loyalty saved."
      }
    },

    // ============ SCENE 3 ============
    {
      id: 3,
      title: "Scene 3 · Fan Zone: Meeting the Fans",
      video: "media/scene3.mp4",
      poster: "media/poster3.svg",
      vtt: "media/scene3.vtt",
      context: "Three fans are chatting near the stage. Listen carefully — you need <b>7/13</b> points.",
      max: 13,
      tasks: [
        { type: "who", title: "Who said it? Mia, Jake or Zara? (1 pt each)",
          items: [
            { q: "'I've been a fan since 2019!'", a: "Mia" },
            { q: "'The guitar solo was insane!'", a: "Jake" },
            { q: "'I follow them on every social media.'", a: "Zara" },
            { q: "'Their new album is my favourite.'", a: "Mia" }
          ]
        },
        { type: "gap", title: "Fill in the missing lyrics (1 pt each)",
          items: [
            { q: "We will ___ the night away.", opts: ["dance","sleep","eat"], a: 0 },
            { q: "Your ___ is shining like a star.", opts: ["voice","shoe","ticket"], a: 0 },
            { q: "Don't stop the ___.", opts: ["music","homework","queue"], a: 0 },
            { q: "We are the ___, we are loud!", opts: ["crowd","teachers","volunteers"], a: 0 },
            { q: "One more ___ before we go!", opts: ["encore","exam","ticket"], a: 0 },
            { q: "I love every ___ of this song.", opts: ["lyric","word","page"], a: 1 }
          ]
        },
        { type: "build", title: "Build the sentence (1 pt each)",
          items: [
            { blocks: ["Mia","has been","a fan","since 2019."], hint: "Subject + has been + noun + since..." },
            { blocks: ["The","guitar solo","was","insane!"], hint: "Subject + was + adjective." },
            { blocks: ["We","are following","them","on Instagram."], hint: "Subject + are following + object + place." }
          ]
        }
      ]
    },

    // ============ SCENE 4 ============
    {
      id: 4,
      title: "Scene 4 · The Merch Stand",
      video: "media/scene4.mp4",
      poster: "media/poster4.svg",
      vtt: "media/scene4.vtt",
      context: "Time to buy something! Match items, answer questions, and write a short SMS. You need <b>6/12</b> points.",
      max: 12,
      tasks: [
        { type: "match", title: "Match product to price (1 pt each)",
          pairs: [
            { l: "Band T-shirt", r: "£25" },
            { l: "Limited hoodie", r: "£55" },
            { l: "Signed poster", r: "£15" },
            { l: "Tour cap", r: "£20" }
          ],
          extra: ["£100","£5"]
        },
        { type: "mcq", title: "Choose the correct answer (1 pt each)",
          items: [
            { q: "Why can't the student buy the red hoodie?", opts: ["It's too cheap","It's sold out","It's ugly"], a: 1, hint: "Watch 0:40." },
            { q: "What payment does the seller prefer?", opts: ["cash only","card or cash","bitcoin"], a: 1, hint: "Watch 0:55." },
            { q: "What discount does the student get?", opts: ["5%","10%","50%"], a: 1, hint: "Watch 1:05." }
          ]
        },
        { type: "sms", title: "Write a short SMS (5 pts)",
          prompt: "Hi! I'm at the festival. I just bought ___ and ___. They cost £___. Unfortunately, ___ was sold out. Can't wait for the show!",
          keywords: ["t-shirt","hoodie","poster","size","discount","cash","card","sold out","limited edition","try on","bought","cost"],
          minWords: 25
        }
      ]
    }
  ]
};
