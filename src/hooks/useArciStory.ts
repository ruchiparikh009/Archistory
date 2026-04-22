import { useState, useCallback, useEffect } from "react";

export interface Landmark {
  id: string;
  name: string;
  location: [number, number];
  description: string;
  imageUrl: string;
  facts: string[];
  trivia: { question: string; options: string[]; answer: number; xp: number }[];
  modelUrl?: string; // Placeholder for 3D model
}

export interface UserProgress {
  xp: number;
  level: number;
  unlockedMonuments: string[];
  badges: string[];
  savedFacts: string[];
}

export const LANDMARKS: Landmark[] = [
  {
    id: "colosseum",
    name: "The Colosseum",
    location: [41.8902, 12.4922],
    description: "An oval amphitheatre in the centre of the city of Rome, Italy.",
    imageUrl: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&q=80&w=1200",
    facts: [
      "The Colosseum could hold between 50,000 and 80,000 spectators.",
      "The arcade of the exterior is made of travertine limestone.",
      "The hypogeum was a complex system of underground tunnels and cages."
    ],
    trivia: [
      {
        question: "What material was primarily used for the Colosseum's exterior?",
        options: ["Granite", "Travertine Limestone", "Marble", "Sandstone"],
        answer: 1,
        xp: 100
      },
      {
        question: "How many spectators could the Colosseum hold at its peak?",
        options: ["20,000", "40,000", "80,000", "150,000"],
        answer: 2,
        xp: 150
      }
    ]
  },
  {
    id: "taj-mahal",
    name: "Taj Mahal",
    location: [27.1751, 78.0421],
    description: "An ivory-white marble mausoleum on the right bank of the river Yamuna in Agra, India.",
    imageUrl: "/taj-mahal.png",
    facts: [
      "It was commissioned in 1631 by the Mughal emperor Shah Jahan.",
      "The main dome is 35 meters high.",
      "The structure uses optical illusions – the minarets are tilted slightly outwards."
    ],
    trivia: [
      {
        question: "Which emperor commissioned the Taj Mahal?",
        options: ["Akbar", "Humayun", "Shah Jahan", "Babur"],
        answer: 2,
        xp: 100
      }
    ]
  },
  {
    id: "parthenon",
    name: "The Parthenon",
    location: [37.9715, 23.7266],
    description: "A former temple on the Athenian Acropolis, Greece, dedicated to the goddess Athena.",
    imageUrl: "/parthenon.png",
    facts: [
      "It is considered the zenith of the Doric order.",
      "No straight lines were used in its construction for optical correction.",
      "The marble was quarried from Mount Pentelicus."
    ],
    trivia: [
      {
        question: "The Parthenon is dedicated to which goddess?",
        options: ["Hera", "Aphrodite", "Athena", "Artemis"],
        answer: 2,
        xp: 100
      }
    ]
  },
  {
    id: "pyramids",
    name: "Great Pyramid of Giza",
    location: [29.9792, 31.1342],
    description: "The oldest and largest of the three pyramids in the Giza pyramid complex in Greater Cairo, Egypt.",
    imageUrl: "https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&q=80&w=1200",
    facts: [
      "It is the oldest of the Seven Wonders of the Ancient World.",
      "It was constructed using approximately 2.3 million stone blocks.",
      "The pyramid was originally covered by casing stones that formed a smooth outer surface."
    ],
    trivia: [
      {
        question: "How many stone blocks were used in the Great Pyramid?",
        options: ["1 million", "2.3 million", "5 million", "500,000"],
        answer: 1,
        xp: 200
      }
    ]
  },
  {
    id: "machu-picchu",
    name: "Machu Picchu",
    location: [-13.1631, -72.5450],
    description: "A 15th-century Inca citadel located in the Eastern Cordillera of southern Peru.",
    imageUrl: "https://images.unsplash.com/photo-1509216242873-7786f446f465?auto=format&fit=crop&q=80&w=1200",
    facts: [
      "It was built in the classical Inca style, with polished dry-stone walls.",
      "Its three primary structures are the Intihuatana, the Temple of the Sun, and the Room of the Three Windows.",
      "Abandoned at the time of the Spanish Conquest, it was unknown to the outside world until 1911."
    ],
    trivia: [
      {
        question: "In which century was Machu Picchu built?",
        options: ["12th", "15th", "18th", "5th"],
        answer: 1,
        xp: 150
      }
    ]
  },
  {
    id: "great-wall",
    name: "Great Wall of China",
    location: [40.4319, 116.5704],
    description: "A series of fortifications that were built across the historical northern borders of ancient Chinese states.",
    imageUrl: "https://images.unsplash.com/photo-1508804185872-d7badad00f7d?auto=format&fit=crop&q=80&w=1200",
    facts: [
      "The wall was built across various dynasties to protect against nomadic groups.",
      "Its total length is approximately 21,196 kilometers.",
      "Many parts of the wall are built with brick, tamped earth, and stone."
    ],
    trivia: [
      {
        question: "What is the total length of the Great Wall?",
        options: ["5,000 km", "10,000 km", "21,196 km", "50,000 km"],
        answer: 2,
        xp: 200
      }
    ]
  },
  {
    id: "statue-liberty",
    name: "Statue of Liberty",
    location: [40.6892, -74.0445],
    description: "A colossal neoclassical sculpture on Liberty Island in New York Harbor in New York City, USA.",
    imageUrl: "https://images.unsplash.com/photo-1605130284535-11dd9eedc58a?auto=format&fit=crop&q=80&w=1200",
    facts: [
      "It was a gift from the people of France to the people of the United States.",
      "The copper statue was designed by Frédéric Auguste Bartholdi.",
      "Its metal framework was built by Gustave Eiffel."
    ],
    trivia: [
      {
        question: "Who designed the metal framework of the Statue of Liberty?",
        options: ["Frédéric Bartholdi", "Gustave Eiffel", "Thomas Edison", "Frank Lloyd Wright"],
        answer: 1,
        xp: 150
      }
    ]
  }
];

export function useArciStory() {
  const [progress, setProgress] = useState<UserProgress>(() => {
    const saved = localStorage.getItem("arciStory_progress");
    return saved ? JSON.parse(saved) : {
      xp: 0,
      level: 1,
      unlockedMonuments: [],
      badges: [],
      savedFacts: []
    };
  });

  const [activeLandmark, setActiveLandmark] = useState<Landmark | null>(null);

  const addXP = useCallback((amount: number) => {
    setProgress(prev => {
      const newXp = prev.xp + amount;
      const newLevel = Math.floor(newXp / 1000) + 1;
      const newProgress = { ...prev, xp: newXp, level: newLevel };
      localStorage.setItem("arciStory_progress", JSON.stringify(newProgress));
      return newProgress;
    });
  }, []);

  const saveFact = useCallback((fact: string) => {
    setProgress(prev => {
      if (prev.savedFacts.includes(fact)) return prev;
      const newProgress = { ...prev, savedFacts: [...prev.savedFacts, fact] };
      localStorage.setItem("arciStory_progress", JSON.stringify(newProgress));
      return newProgress;
    });
  }, []);

  return {
    progress,
    activeLandmark,
    setActiveLandmark,
    addXP,
    saveFact,
    landmarks: LANDMARKS
  };
}
