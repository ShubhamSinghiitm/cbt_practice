export interface QuestionData {
  id?: string;
  type: "single" | "multiple" | "numerical";
  subject: "Quantitative Aptitude" | "Logical Reasoning" | "Verbal Ability" | "Computer Science";
  question: string;
  options?: string[];
  correctAnswer: string | string[];
  marks: number;
  negativeMarks: number;
  explanation: string;
}

// Generate the 100 questions
export function getMockQuestions(): QuestionData[] {
  const list: QuestionData[] = [];

  // ================= QUANTITATIVE APTITUDE (25 questions) =================
  // Single Correct (15)
  list.push(
    {
      type: "single",
      subject: "Quantitative Aptitude",
      question: "A train running at the speed of 60 km/hr crosses a pole in 9 seconds. What is the length of the train?",
      options: ["120 meters", "150 meters", "324 meters", "180 meters"],
      correctAnswer: "150 meters",
      marks: 3,
      negativeMarks: 1,
      explanation: "Speed = 60 * (5/18) m/sec = 50/3 m/sec. Length of Train = Speed * Time = (50/3) * 9 = 150 meters."
    },
    {
      type: "single",
      subject: "Quantitative Aptitude",
      question: "A sum of money at simple interest amounts to Rs. 815 in 3 years and to Rs. 854 in 4 years. The sum is:",
      options: ["Rs. 650", "Rs. 690", "Rs. 698", "Rs. 700"],
      correctAnswer: "Rs. 698",
      marks: 3,
      negativeMarks: 1,
      explanation: "S.I. for 1 year = Rs. (854 - 815) = Rs. 39. S.I. for 3 years = Rs. (39 * 3) = Rs. 117. Principal = Rs. (815 - 117) = Rs. 698."
    },
    {
      type: "single",
      subject: "Quantitative Aptitude",
      question: "The average of 20 numbers is zero. Of them, at the most, how many may be greater than zero?",
      options: ["0", "1", "10", "19"],
      correctAnswer: "19",
      marks: 3,
      negativeMarks: 1,
      explanation: "Average of 20 numbers = 0. Therefore, sum of 20 numbers = 0. We can have 19 numbers positive, and the 20th number can be a negative number equal to the sum of the 19 numbers. So, at most 19 numbers can be greater than zero."
    },
    {
      type: "single",
      subject: "Quantitative Aptitude",
      question: "If 20% of a = b, then b% of 20 is the same as:",
      options: ["4% of a", "5% of a", "20% of a", "None of these"],
      correctAnswer: "4% of a",
      marks: 3,
      negativeMarks: 1,
      explanation: "20% of a = b => (20/100)*a = b => b = a/5. b% of 20 = (b/100)*20 = b/5 = (a/5)/5 = a/25 = 4% of a."
    },
    {
      type: "single",
      subject: "Quantitative Aptitude",
      question: "Two numbers are respectively 20% and 50% more than a third number. The ratio of the two numbers is:",
      options: ["2:5", "3:5", "4:5", "5:4"],
      correctAnswer: "4:5",
      marks: 3,
      negativeMarks: 1,
      explanation: "Let third number be 100. Then first is 120 and second is 150. Ratio = 120:150 = 4:5."
    }
  );

  for (let i = 6; i <= 15; i++) {
    const correctVal = 3;
    list.push({
      type: "single",
      subject: "Quantitative Aptitude",
      question: `Find the value of x if ${i * 4}x - ${i * 2} = ${i * 10}.`,
      options: [`${correctVal - 1}`, `${correctVal}`, `${correctVal + 1}`, `${correctVal + 2}`],
      correctAnswer: `${correctVal}`,
      marks: 3,
      negativeMarks: 1,
      explanation: `Solve the equation: ${i * 4}x = ${i * 10} + ${i * 2} = ${i * 12} => x = 3.`
    });
  }

  // Multiple Correct (5)
  list.push(
    {
      type: "multiple",
      subject: "Quantitative Aptitude",
      question: "Which of the following are prime numbers?",
      options: ["17", "27", "37", "47"],
      correctAnswer: ["17", "37", "47"],
      marks: 4,
      negativeMarks: 1,
      explanation: "17, 37, and 47 are prime numbers as they only have 1 and themselves as factors. 27 is divisible by 3 and 9 (3 * 9 = 27)."
    },
    {
      type: "multiple",
      subject: "Quantitative Aptitude",
      question: "Identify the fractions that are larger than 1/2:",
      options: ["2/5", "3/5", "5/8", "4/9"],
      correctAnswer: ["3/5", "5/8"],
      marks: 4,
      negativeMarks: 1,
      explanation: "1/2 = 0.5. 2/5 = 0.4. 3/5 = 0.6 (> 0.5). 5/8 = 0.625 (> 0.5). 4/9 = 0.444."
    }
  );

  for (let i = 18; i <= 20; i++) {
    const base = i - 13; // 5, 6, 7
    const m1 = base * 2 * 2;
    const m2 = base * 2 * 3;
    const m3 = base * 2 + 1;
    const m4 = 11;
    list.push({
      type: "multiple",
      subject: "Quantitative Aptitude",
      question: `Which of the following numbers are multiples of both ${base} and 2?`,
      options: [`${m1}`, `${m2}`, `${m3}`, `${m4}`].sort(() => Math.random() - 0.5),
      correctAnswer: [`${m1}`, `${m2}`],
      marks: 4,
      negativeMarks: 1,
      explanation: `Multiples of both ${base} and 2 must be multiples of ${base * 2}. ${m1} and ${m2} fit this.`
    });
  }

  // Numerical (5)
  list.push(
    {
      type: "numerical",
      subject: "Quantitative Aptitude",
      question: "A cistern can be filled by a tap in 4 hours while it can be emptied by another tap in 9 hours. If both taps are opened simultaneously, in how many hours will the cistern be filled? (Round off to one decimal place)",
      correctAnswer: "7.2",
      marks: 3,
      negativeMarks: 0,
      explanation: "Net fill rate in 1 hr = 1/4 - 1/9 = 5/36. Time taken = 36/5 = 7.2 hours."
    },
    {
      type: "numerical",
      subject: "Quantitative Aptitude",
      question: "Find the sum of all natural numbers between 1 and 20 (both inclusive).",
      correctAnswer: "210",
      marks: 3,
      negativeMarks: 0,
      explanation: "Sum = n * (n + 1) / 2 = 20 * 21 / 2 = 210."
    }
  );

  for (let i = 23; i <= 25; i++) {
    const val1 = i * 2;
    const val2 = i + 5;
    list.push({
      type: "numerical",
      subject: "Quantitative Aptitude",
      question: `Evaluate the expression: (${val1} * ${val2}) / ${i}.`,
      correctAnswer: `${(val1 * val2) / i}`,
      marks: 3,
      negativeMarks: 0,
      explanation: `(${val1} * ${val2}) = ${val1 * val2}. Dividing by ${i} yields ${(val1 * val2) / i}.`
    });
  }


  // ================= LOGICAL REASONING (25 questions) =================
  // Single Correct (15)
  list.push(
    {
      type: "single",
      subject: "Logical Reasoning",
      question: "Look at this series: 2, 1, (1/2), (1/4), ... What number should come next?",
      options: ["(1/3)", "(1/8)", "(2/8)", "(1/16)"],
      correctAnswer: "(1/8)",
      marks: 3,
      negativeMarks: 1,
      explanation: "This is a simple division series; each number is one-half of the previous number."
    },
    {
      type: "single",
      subject: "Logical Reasoning",
      question: "Cup is to Coffee as Bowl is to:",
      options: ["Dish", "Soup", "Spoon", "Food"],
      correctAnswer: "Soup",
      marks: 3,
      negativeMarks: 1,
      explanation: "Coffee is served in a cup, and soup is served in a bowl."
    },
    {
      type: "single",
      subject: "Logical Reasoning",
      question: "If FRIEND is coded as HUMJTK, how is CANDLE coded?",
      options: ["EDRIRL", "DCQHQK", "ESJFME", "FYOBOC"],
      correctAnswer: "EDRIRL",
      marks: 3,
      negativeMarks: 1,
      explanation: "Each letter of FRIEND is shifted by +2, +3, +4, +5, +6, +7. Applying this to CANDLE yields EDRIRL."
    }
  );

  for (let i = 4; i <= 15; i++) {
    list.push({
      type: "single",
      subject: "Logical Reasoning",
      question: `Complete the analogy. Light : Darkness :: Knowledge : ? (Scenario ${i})`,
      options: ["Ignorance", "Intelligence", "Books", "School"],
      correctAnswer: "Ignorance",
      marks: 3,
      negativeMarks: 1,
      explanation: "Light is the opposite of darkness. Similarly, knowledge is the opposite of ignorance."
    });
  }

  // Multiple Correct (5)
  list.push(
    {
      type: "multiple",
      subject: "Logical Reasoning",
      question: "Which of the following relationships can be true if A is the uncle of B?",
      options: [
        "A is the brother of B's father",
        "A is the brother of B's mother",
        "A is the sister of B's father",
        "A is the husband of B's aunt"
      ],
      correctAnswer: ["A is the brother of B's father", "A is the brother of B's mother", "A is the husband of B's aunt"],
      marks: 4,
      negativeMarks: 1,
      explanation: "An uncle can be a paternal uncle (brother of father), maternal uncle (brother of mother), or uncle-in-law (husband of father's/mother's sister)."
    }
  );

  for (let i = 17; i <= 20; i++) {
    list.push({
      type: "multiple",
      subject: "Logical Reasoning",
      question: `Which of these symbols represent logic gates in digital logic? (Variant ${i})`,
      options: ["AND", "OR", "XOR", "MUX"],
      correctAnswer: ["AND", "OR", "XOR"],
      marks: 4,
      negativeMarks: 1,
      explanation: "AND, OR, and XOR are fundamental logic gates. MUX is a Multiplexer combination circuit."
    });
  }

  // Numerical (5)
  list.push(
    {
      type: "numerical",
      subject: "Logical Reasoning",
      question: "In a family, there are 2 parents, 3 sons, and each son has exactly 1 sister. How many members are there in the family in total?",
      correctAnswer: "6",
      marks: 3,
      negativeMarks: 0,
      explanation: "2 parents, 3 sons, and 1 sister (who is sister to all 3 sons). Total = 2 + 3 + 1 = 6 members."
    },
    {
      type: "numerical",
      subject: "Logical Reasoning",
      question: "If Monday is the 1st day of the month, what numerical day of the month will the third Wednesday be?",
      correctAnswer: "17",
      marks: 3,
      negativeMarks: 0,
      explanation: "Monday=1, Tuesday=2, Wednesday=3 (1st Wednesday). 2nd Wednesday = 3+7 = 10. 3rd Wednesday = 10+7 = 17."
    }
  );

  for (let i = 23; i <= 25; i++) {
    const sides = i - 15;
    list.push({
      type: "numerical",
      subject: "Logical Reasoning",
      question: `How many vertices does a polygon with ${sides} sides have?`,
      correctAnswer: `${sides}`,
      marks: 3,
      negativeMarks: 0,
      explanation: "A polygon has the same number of vertices as it has sides."
    });
  }


  // ================= VERBAL ABILITY (25 questions) =================
  // Single Correct (15)
  list.push(
    {
      type: "single",
      subject: "Verbal Ability",
      question: "Choose the word which is most nearly OPPOSITE in meaning to: ABANDON",
      options: ["Retain", "Relinquish", "Forgo", "Surrender"],
      correctAnswer: "Retain",
      marks: 3,
      negativeMarks: 1,
      explanation: "Abandon means to give up completely. The opposite is Retain, which means to keep possession of."
    },
    {
      type: "single",
      subject: "Verbal Ability",
      question: "Find the correctly spelled word:",
      options: ["Receive", "Recieve", "Recive", "Receeve"],
      correctAnswer: "Receive",
      marks: 3,
      negativeMarks: 1,
      explanation: "The correct spelling is 'Receive' (rule: 'i' before 'e' except after 'c')."
    },
    {
      type: "single",
      subject: "Verbal Ability",
      question: "Fill in the blank: She was so ______ by the news that she could not speak.",
      options: ["stupefied", "delighted", "agitated", "exasperated"],
      correctAnswer: "stupefied",
      marks: 3,
      negativeMarks: 1,
      explanation: "Stupefied means unable to think or feel properly, which fits the context."
    }
  );

  for (let i = 4; i <= 15; i++) {
    list.push({
      type: "single",
      subject: "Verbal Ability",
      question: `What is the synonym of 'Candid'? (Variant ${i})`,
      options: ["Frank", "Devious", "Secretive", "Shy"],
      correctAnswer: "Frank",
      marks: 3,
      negativeMarks: 1,
      explanation: "Candid means truthful and straightforward; frank."
    });
  }

  // Multiple Correct (5)
  list.push(
    {
      type: "multiple",
      subject: "Verbal Ability",
      question: "Which of the following words are synonyms of 'Vibrant'?",
      options: ["Energetic", "Lively", "Dull", "Spirited"],
      correctAnswer: ["Energetic", "Lively", "Spirited"],
      marks: 4,
      negativeMarks: 1,
      explanation: "Vibrant means full of energy and life. Energetic, Lively, and Spirited are synonyms."
    }
  );

  for (let i = 17; i <= 20; i++) {
    list.push({
      type: "multiple",
      subject: "Verbal Ability",
      question: `Select the grammatically correct sentences: (Set ${i})`,
      options: [
        "She doesn't know where the keys are.",
        "She don't know where the keys are.",
        "Each of the students has a book.",
        "Each of the students have a book."
      ],
      correctAnswer: ["She doesn't know where the keys are.", "Each of the students has a book."],
      marks: 4,
      negativeMarks: 1,
      explanation: "'She' takes 'doesn't'. 'Each' is singular and takes 'has'."
    });
  }

  // Numerical (5)
  list.push(
    {
      type: "numerical",
      subject: "Verbal Ability",
      question: "How many vowels are there in the word 'COMMUNICATION'?",
      correctAnswer: "6",
      marks: 3,
      negativeMarks: 0,
      explanation: "The vowels in C-O-M-M-U-N-I-C-A-T-I-O-N are O, U, I, A, I, O. Total = 6 vowels."
    },
    {
      type: "numerical",
      subject: "Verbal Ability",
      question: "How many letters are there in the longest word of the phrase: 'The quick brown fox jumps over the lazy dog'?",
      correctAnswer: "5",
      marks: 3,
      negativeMarks: 0,
      explanation: "The words 'quick', 'brown', and 'jumps' all have 5 letters. There are no longer words."
    }
  );

  for (let i = 23; i <= 25; i++) {
    const numLetters = i - 15;
    list.push({
      type: "numerical",
      subject: "Verbal Ability",
      question: `How many consonants are in the word '${"B".repeat(numLetters)}'?`,
      correctAnswer: `${numLetters}`,
      marks: 3,
      negativeMarks: 0,
      explanation: `'B' is a consonant. Repeated ${numLetters} times, it contains ${numLetters} consonants.`
    });
  }


  // ================= COMPUTER SCIENCE (25 questions) =================
  // Single Correct (15)
  list.push(
    {
      type: "single",
      subject: "Computer Science",
      question: "What is the time complexity of searching an element in a balanced Binary Search Tree (BST)?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      correctAnswer: "O(log n)",
      marks: 3,
      negativeMarks: 1,
      explanation: "In a balanced BST, height is O(log n). Each binary choice splits the search space in half, resulting in O(log n) time."
    },
    {
      type: "single",
      subject: "Computer Science",
      question: "Which layer of the OSI model is responsible for routing packets across networks?",
      options: ["Transport Layer", "Data Link Layer", "Network Layer", "Physical Layer"],
      correctAnswer: "Network Layer",
      marks: 3,
      negativeMarks: 1,
      explanation: "The Network Layer handles packet routing, logical addressing (IP), and path determination."
    },
    {
      type: "single",
      subject: "Computer Science",
      question: "Which SQL statement is used to extract data from a database?",
      options: ["GET", "EXTRACT", "SELECT", "OPEN"],
      correctAnswer: "SELECT",
      marks: 3,
      negativeMarks: 1,
      explanation: "The SELECT statement queries database tables and extracts the matching rows."
    },
    {
      type: "single",
      subject: "Computer Science",
      question: "What does HTTP stand for?",
      options: [
        "Hypertext Transfer Protocol",
        "Hypertext Transmission Protocol",
        "High Transfer Text Protocol",
        "Hyper Terminal Text Protocol"
      ],
      correctAnswer: "Hypertext Transfer Protocol",
      marks: 3,
      negativeMarks: 1,
      explanation: "HTTP stands for Hypertext Transfer Protocol."
    }
  );

  for (let i = 5; i <= 15; i++) {
    list.push({
      type: "single",
      subject: "Computer Science",
      question: `Which of the following is a volatile memory? (Variant ${i})`,
      options: ["ROM", "RAM", "EPROM", "Flash Memory"],
      correctAnswer: "RAM",
      marks: 3,
      negativeMarks: 1,
      explanation: "RAM is volatile memory; it loses its data when power is turned off."
    });
  }

  // Multiple Correct (5)
  list.push(
    {
      type: "multiple",
      subject: "Computer Science",
      question: "Which of the following are pillars of Object-Oriented Programming (OOP)?",
      options: ["Encapsulation", "Compilation", "Inheritance", "Polymorphism"],
      correctAnswer: ["Encapsulation", "Inheritance", "Polymorphism"],
      marks: 4,
      negativeMarks: 1,
      explanation: "The pillars are Encapsulation, Inheritance, Polymorphism, and Abstraction."
    },
    {
      type: "multiple",
      subject: "Computer Science",
      question: "Which of the following are HTTP methods?",
      options: ["GET", "PUSH", "POST", "DELETE"],
      correctAnswer: ["GET", "POST", "DELETE"],
      marks: 4,
      negativeMarks: 1,
      explanation: "GET, POST, and DELETE are standard HTTP methods."
    }
  );

  for (let i = 18; i <= 20; i++) {
    list.push({
      type: "multiple",
      subject: "Computer Science",
      question: `Select the relational database management systems (RDBMS) from the list below: (Variant ${i})`,
      options: ["PostgreSQL", "MongoDB", "MySQL", "Redis"],
      correctAnswer: ["PostgreSQL", "MySQL"],
      marks: 4,
      negativeMarks: 1,
      explanation: "PostgreSQL and MySQL are relational databases. MongoDB is Document NoSQL, Redis is Key-Value cache."
    });
  }

  // Numerical (5)
  list.push(
    {
      type: "numerical",
      subject: "Computer Science",
      question: "What is the decimal representation of the binary number 1101?",
      correctAnswer: "13",
      marks: 3,
      negativeMarks: 0,
      explanation: "1101 in binary = (1 * 8) + (1 * 4) + (0 * 2) + (1 * 1) = 13."
    },
    {
      type: "numerical",
      subject: "Computer Science",
      question: "How many bits are there in a single byte?",
      correctAnswer: "8",
      marks: 3,
      negativeMarks: 0,
      explanation: "A byte consists of 8 bits."
    }
  );

  for (let i = 23; i <= 25; i++) {
    const power = i - 18; // 5, 6, 7
    list.push({
      type: "numerical",
      subject: "Computer Science",
      question: `What is 2 raised to the power of ${power}?`,
      correctAnswer: `${Math.pow(2, power)}`,
      marks: 3,
      negativeMarks: 0,
      explanation: `2^${power} = ${Math.pow(2, power)}.`
    });
  }

  return list;
}

export function getDeledQuestions(): QuestionData[] {
  return [
    {
      type: "single",
      subject: "General Hindi ||| सामान्य हिंदी" as any,
      question: "Select the correct spelling of the Hindi word for 'bright/glowing': ||| दिए गए शब्दों में से 'शुद्ध वर्तनी' (उज्ज्वल) का चयन कीजिए:",
      options: ["उज्वल", "उज्ज्वल", "उजवल", "उज्व्ल"],
      correctAnswer: "उज्ज्वल",
      marks: 1,
      negativeMarks: 0,
      explanation: "The correct spelling is उज्ज्वल. ||| उज्ज्वल का संधि विच्छेद उद् + ज्वल होता है, अतः दो आधे 'ज' होते हैं।"
    },
    {
      type: "single",
      subject: "General Hindi ||| सामान्य हिंदी" as any,
      question: "What is the single word substitute for 'One who knows everything'? ||| 'जो सब कुछ जानता हो' के लिए एक शब्द कौन सा है?",
      options: ["अल्पज्ञ (Alpajya)", "सर्वज्ञ (Sarvajya)", "बुद्धिमान (Budhiman)", "ज्ञानी (Gyani)"],
      correctAnswer: "सर्वज्ञ (Sarvajya)",
      marks: 1,
      negativeMarks: 0,
      explanation: "One who knows everything is called 'Sarvajya'. ||| सब कुछ जानने वाले को 'सर्वज्ञ' और कम जानने वाले को 'अल्पज्ञ' कहा जाता है।"
    },
    {
      type: "single",
      subject: "Mathematics ||| गणित" as any,
      question: "The sum of two numbers is 36 and their difference is 12. Find the larger number: ||| दो संख्याओं का योग 36 है तथा उनका अंतर 12 है। बड़ी संख्या ज्ञात कीजिए:",
      options: ["24", "18", "20", "22"],
      correctAnswer: "24",
      marks: 1,
      negativeMarks: 0,
      explanation: "Let the numbers be x and y. x + y = 36, x - y = 12. Adding both gives 2x = 48 => x = 24. ||| माना संख्याएँ x और y हैं। x + y = 36, x - y = 12. दोनों समीकरणों को जोड़ने पर, 2x = 48 => x = 24."
    },
    {
      type: "single",
      subject: "Mathematics ||| गणित" as any,
      question: "If the radius of a circle is doubled, its area becomes how many times the original area? ||| यदि किसी वृत्त की त्रिज्या दोगुनी कर दी जाए, तो उसका क्षेत्रफल मूल क्षेत्रफल का कितना गुना हो जाएगा?",
      options: ["2 times ||| 2 गुना", "4 times ||| 4 गुना", "8 times ||| 8 गुना", "16 times ||| 16 गुना"],
      correctAnswer: "4 times ||| 4 गुना",
      marks: 1,
      negativeMarks: 0,
      explanation: "Area is proportional to r^2. If r is doubled, Area becomes (2)^2 = 4 times. ||| क्षेत्रफल \u03c0r\u00b2 होता है। त्रिज्या दोगुनी करने पर नया क्षेत्रफल \u03c0(2r)\u00b2 = 4\u03c0r\u00b2 हो जाएगा, जो कि 4 गुना है।"
    },
    {
      type: "single",
      subject: "Science ||| विज्ञान" as any,
      question: "What is the SI unit of electric current? ||| विद्युत धारा का एस.आई. (SI) मात्रक क्या है?",
      options: ["Volt ||| वोल्ट", "Ampere ||| एम्पियर", "Ohm ||| ओह्म", "Watt ||| वाट"],
      correctAnswer: "Ampere ||| एम्पियर",
      marks: 1,
      negativeMarks: 0,
      explanation: "The SI unit of electric current is Ampere. ||| विद्युत धारा (Electric Current) का SI मात्रक एम्पियर (Ampere) होता है।"
    },
    {
      type: "single",
      subject: "Science ||| विज्ञान" as any,
      question: "Which of the following gases is essential for photosynthesis in plants? ||| निम्नलिखित में से कौन सी गैस पौधों में प्रकाश संश्लेषण के लिए आवश्यक है?",
      options: ["Oxygen ||| ऑक्सीजन", "Carbon Dioxide ||| कार्बन डाइऑक्साइड", "Nitrogen ||| नाइट्रोजन", "Hydrogen ||| हाइड्रोजन"],
      correctAnswer: "Carbon Dioxide ||| कार्बन डाइऑक्साइड",
      marks: 1,
      negativeMarks: 0,
      explanation: "Carbon dioxide (CO2) is absorbed by plants for photosynthesis. ||| प्रकाश संश्लेषण में पौधे सूर्य के प्रकाश की उपस्थिति में कार्बन डाइऑक्साइड (CO2) और जल का उपयोग करके अपना भोजन बनाते हैं।"
    },
    {
      type: "single",
      subject: "Social Science ||| सामाजिक विज्ञान" as any,
      question: "Who is known as the Father of the Indian Constitution? ||| भारतीय संविधान का जनक किसे कहा जाता है?",
      options: ["Dr. Rajendra Prasad ||| डॉ. राजेन्द्र प्रसाद", "Dr. B. R. Ambedkar ||| डॉ. बी. आर. अम्बेडकर", "Jawaharlal Nehru ||| जवाहरलाल नेहरू", "Mahatma Gandhi ||| महात्मा गांधी"],
      correctAnswer: "Dr. B. R. Ambedkar ||| डॉ. बी. आर. अम्बेडकर",
      marks: 1,
      negativeMarks: 0,
      explanation: "Dr. B. R. Ambedkar was the Chairman of the Drafting Committee. ||| डॉ. भीमराव अम्बेडकर को भारतीय संविधान का जनक (Father of the Indian Constitution) माना जाता है।"
    },
    {
      type: "single",
      subject: "Social Science ||| सामाजिक विज्ञान" as any,
      question: "Who led the 1857 revolt in Bihar? ||| बिहार में 1857 की क्रांति का नेतृत्व किसने किया था?",
      options: ["Kunwar Singh ||| कुंवर सिंह", "Nana Sahib ||| नाना साहब", "Tatya Tope ||| तात्या टोपे", "Mangal Pandey ||| मंगल पाण्डेय"],
      correctAnswer: "Kunwar Singh ||| कुंवर सिंह",
      marks: 1,
      negativeMarks: 0,
      explanation: "Kunwar Singh led the rebellion from Jagdishpur. ||| बिहार के जगदीशपुर के जमींदार वीर कुंवर सिंह ने बिहार में 1857 के विद्रोह का नेतृत्व किया था।"
    },
    {
      type: "single",
      subject: "General English ||| सामान्य अंग्रेजी" as any,
      question: "Choose the correct passive voice of the sentence: 'She writes a letter.'",
      options: ["A letter was written by her.", "A letter is written by her.", "A letter is being written by her.", "A letter has been written by her."],
      correctAnswer: "A letter is written by her.",
      marks: 1,
      negativeMarks: 0,
      explanation: "Active Voice in Simple Present tense is converted to 'is/am/are + V3' in Passive Voice. ||| सामान्य वर्तमान काल (Simple Present) को पैसिव वॉइस में 'is/am/are + V3' में बदला जाता है।"
    },
    {
      type: "single",
      subject: "General English ||| सामान्य अंग्रेजी" as any,
      question: "Fill in the blank with the correct preposition: 'He is proficient ________ English.'",
      options: ["at", "in", "with", "for"],
      correctAnswer: "in",
      marks: 1,
      negativeMarks: 0,
      explanation: "'Proficient in' is the correct idiomatic phrase used to express expertise in a field or language. ||| किसी भाषा या विषय में प्रवीणता के लिए 'proficient in' का प्रयोग किया जाता है।"
    },
    {
      type: "single",
      subject: "Logical & Analytical Reasoning ||| तार्किक एवं विश्लेषणात्मक क्षमता" as any,
      question: "Find the next term in the series: 3, 6, 12, 24, 48, ?",
      options: ["60", "72", "84", "96"],
      correctAnswer: "96",
      marks: 1,
      negativeMarks: 0,
      explanation: "Each number in the series is multiplied by 2 to get the next term. 48 * 2 = 96. ||| शृंखला की प्रत्येक संख्या को 2 से गुणा किया जाता है। 48 * 2 = 96।"
    },
    {
      type: "single",
      subject: "Logical & Analytical Reasoning ||| तार्किक एवं विश्लेषणात्मक क्षमता" as any,
      question: "If 'COB' is coded as 3152, how is 'DELED' coded? ||| यदि 'COB' को 3152 के रूप में कोडित किया जाता है, तो 'DELED' को कैसे कोडित किया जाएगा?",
      options: ["451254", "451252", "451253", "451255"],
      correctAnswer: "451254",
      marks: 1,
      negativeMarks: 0,
      explanation: "Each letter is represented by its English alphabetical position: C=3, O=15, B=2. Likewise, D=4, E=5, L=12, E=5, D=4. ||| प्रत्येक अक्षर को उसके वर्णमाला क्रम में रखा गया है: C=3, O=15, B=2. इसी प्रकार D=4, E=5, L=12, E=5, D=4।"
    }
  ];
}
