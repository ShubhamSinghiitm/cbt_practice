const fs = require("fs");
const path = require("path");

const MOCK_DB_PATH = path.join(__dirname, "mockDb.json");

if (!fs.existsSync(MOCK_DB_PATH)) {
  console.error("mockDb.json not found!");
  process.exit(1);
}

const db = JSON.parse(fs.readFileSync(MOCK_DB_PATH, "utf8"));

const deledTestId = "bihar-deled-mock-test";

// Check if test exists, if so remove it to avoid duplication
db.tests = db.tests.filter(t => t.id !== deledTestId);
db.questions = db.questions.filter(q => q.testId !== deledTestId);

const deledTest = {
  id: deledTestId,
  title: "Bihar D.El.Ed Joint Entrance Exam (Bilingual Mock) ||| बिहार डी.एल.एड संयुक्त प्रवेश परीक्षा (द्विभाषी)",
  duration: 120,
  totalMarks: 12,
  createdAt: new Date().toISOString()
};

const deledQuestions = [
  {
    id: "deled-q-1",
    testId: deledTestId,
    type: "single",
    subject: "General Hindi ||| सामान्य हिंदी",
    question: "Select the correct spelling of the Hindi word for 'bright/glowing': ||| दिए गए शब्दों में से 'शुद्ध वर्तनी' (उज्ज्वल) का चयन कीजिए:",
    options: ["उज्वल", "उज्ज्वल", "उजवल", "उज्व्ल"],
    correctAnswer: "उज्ज्वल",
    marks: 1,
    negativeMarks: 0,
    explanation: "The correct spelling is उज्ज्वल. ||| उज्ज्वल का संधि विच्छेद उद् + ज्वल होता है, अतः दो आधे 'ज' होते हैं।"
  },
  {
    id: "deled-q-2",
    testId: deledTestId,
    type: "single",
    subject: "General Hindi ||| सामान्य हिंदी",
    question: "What is the single word substitute for 'One who knows everything'? ||| 'जो सब कुछ जानता हो' के लिए एक शब्द कौन सा है?",
    options: ["अल्पज्ञ (Alpajya)", "सर्वज्ञ (Sarvajya)", "बुद्धिमान (Budhiman)", "ज्ञानी (Gyani)"],
    correctAnswer: "सर्वज्ञ (Sarvajya)",
    marks: 1,
    negativeMarks: 0,
    explanation: "One who knows everything is called 'Sarvajya'. ||| सब कुछ जानने वाले को 'सर्वज्ञ' और कम जानने वाले को 'अल्पज्ञ' कहा जाता है।"
  },
  {
    id: "deled-q-3",
    testId: deledTestId,
    type: "single",
    subject: "Mathematics ||| गणित",
    question: "The sum of two numbers is 36 and their difference is 12. Find the larger number: ||| दो संख्याओं का योग 36 है तथा उनका अंतर 12 है। बड़ी संख्या ज्ञात कीजिए:",
    options: ["24", "18", "20", "22"],
    correctAnswer: "24",
    marks: 1,
    negativeMarks: 0,
    explanation: "Let the numbers be x and y. x + y = 36, x - y = 12. Adding both gives 2x = 48 => x = 24. ||| माना संख्याएँ x और y हैं। x + y = 36, x - y = 12. दोनों समीकरणों को जोड़ने पर, 2x = 48 => x = 24."
  },
  {
    id: "deled-q-4",
    testId: deledTestId,
    type: "single",
    subject: "Mathematics ||| गणित",
    question: "If the radius of a circle is doubled, its area becomes how many times the original area? ||| यदि किसी वृत्त की त्रिज्या दोगुनी कर दी जाए, तो उसका क्षेत्रफल मूल क्षेत्रफल का कितना गुना हो जाएगा?",
    options: ["2 times ||| 2 गुना", "4 times ||| 4 गुना", "8 times ||| 8 गुना", "16 times ||| 16 गुना"],
    correctAnswer: "4 times ||| 4 गुना",
    marks: 1,
    negativeMarks: 0,
    explanation: "Area is proportional to r^2. If r is doubled, Area becomes (2)^2 = 4 times. ||| क्षेत्रफल \u03c0r\u00b2 होता है। त्रिज्या दोगुनी करने पर नया क्षेत्रफल \u03c0(2r)\u00b2 = 4\u03c0r\u00b2 हो जाएगा, जो कि 4 गुना है।"
  },
  {
    id: "deled-q-5",
    testId: deledTestId,
    type: "single",
    subject: "Science ||| विज्ञान",
    question: "What is the SI unit of electric current? ||| विद्युत धारा का एस.आई. (SI) मात्रक क्या है?",
    options: ["Volt ||| वोल्ट", "Ampere ||| एम्पियर", "Ohm ||| ओह्म", "Watt ||| वाट"],
    correctAnswer: "Ampere ||| एम्पियर",
    marks: 1,
    negativeMarks: 0,
    explanation: "The SI unit of electric current is Ampere. ||| विद्युत धारा (Electric Current) का SI मात्रक एम्पियर (Ampere) होता है।"
  },
  {
    id: "deled-q-6",
    testId: deledTestId,
    type: "single",
    subject: "Science ||| विज्ञान",
    question: "Which of the following gases is essential for photosynthesis in plants? ||| निम्नलिखित में से कौन सी गैस पौधों में प्रकाश संश्लेषण के लिए आवश्यक है?",
    options: ["Oxygen ||| ऑक्सीजन", "Carbon Dioxide ||| कार्बन डाइऑक्साइड", "Nitrogen ||| नाइट्रोजन", "Hydrogen ||| हाइड्रोजन"],
    correctAnswer: "Carbon Dioxide ||| कार्बन डाइऑक्साइड",
    marks: 1,
    negativeMarks: 0,
    explanation: "Carbon dioxide (CO2) is absorbed by plants for photosynthesis. ||| प्रकाश संश्लेषण में पौधे सूर्य के प्रकाश की उपस्थिति में कार्बन डाइऑक्साइड (CO2) और जल का उपयोग करके अपना भोजन बनाते हैं।"
  },
  {
    id: "deled-q-7",
    testId: deledTestId,
    type: "single",
    subject: "Social Science ||| सामाजिक विज्ञान",
    question: "Who is known as the Father of the Indian Constitution? ||| भारतीय संविधान का जनक किसे कहा जाता है?",
    options: ["Dr. Rajendra Prasad ||| डॉ. राजेन्द्र प्रसाद", "Dr. B. R. Ambedkar ||| डॉ. बी. आर. अम्बेडकर", "Jawaharlal Nehru ||| जवाहरलाल नेहरू", "Mahatma Gandhi ||| महात्मा गांधी"],
    correctAnswer: "Dr. B. R. Ambedkar ||| डॉ. बी. आर. अम्बेडकर",
    marks: 1,
    negativeMarks: 0,
    explanation: "Dr. B. R. Ambedkar was the Chairman of the Drafting Committee. ||| डॉ. भीमराव अम्बेडकर को भारतीय संविधान का जनक (Father of the Indian Constitution) माना जाता है।"
  },
  {
    id: "deled-q-8",
    testId: deledTestId,
    type: "single",
    subject: "Social Science ||| सामाजिक विज्ञान",
    question: "Who led the 1857 revolt in Bihar? ||| बिहार में 1857 की क्रांति का नेतृत्व किसने किया था?",
    options: ["Kunwar Singh ||| कुंवर सिंह", "Nana Sahib ||| नाना साहब", "Tatya Tope ||| तात्या टोपे", "Mangal Pandey ||| मंगल पाण्डेय"],
    correctAnswer: "Kunwar Singh ||| कुंवर सिंह",
    marks: 1,
    negativeMarks: 0,
    explanation: "Kunwar Singh led the rebellion from Jagdishpur. ||| बिहार के जगदीशपुर के जमींदार वीर कुंवर सिंह ने बिहार में 1857 के विद्रोह का नेतृत्व किया था।"
  },
  {
    id: "deled-q-9",
    testId: deledTestId,
    type: "single",
    subject: "General English ||| सामान्य अंग्रेजी",
    question: "Choose the correct passive voice of the sentence: 'She writes a letter.'",
    options: ["A letter was written by her.", "A letter is written by her.", "A letter is being written by her.", "A letter has been written by her."],
    correctAnswer: "A letter is written by her.",
    marks: 1,
    negativeMarks: 0,
    explanation: "Active Voice in Simple Present tense is converted to 'is/am/are + V3' in Passive Voice. ||| सामान्य वर्तमान काल (Simple Present) को पैसिव वॉइस में 'is/am/are + V3' में बदला जाता है।"
  },
  {
    id: "deled-q-10",
    testId: deledTestId,
    type: "single",
    subject: "General English ||| सामान्य अंग्रेजी",
    question: "Fill in the blank with the correct preposition: 'He is proficient ________ English.'",
    options: ["at", "in", "with", "for"],
    correctAnswer: "in",
    marks: 1,
    negativeMarks: 0,
    explanation: "'Proficient in' is the correct idiomatic phrase used to express expertise in a field or language. ||| किसी भाषा या विषय में प्रवीणता के लिए 'proficient in' का प्रयोग किया जाता है।"
  },
  {
    id: "deled-q-11",
    testId: deledTestId,
    type: "single",
    subject: "Logical & Analytical Reasoning ||| तार्किक एवं विश्लेषणात्मक क्षमता",
    question: "Find the next term in the series: 3, 6, 12, 24, 48, ?",
    options: ["60", "72", "84", "96"],
    correctAnswer: "96",
    marks: 1,
    negativeMarks: 0,
    explanation: "Each number in the series is multiplied by 2 to get the next term. 48 * 2 = 96. ||| शृंखला की प्रत्येक संख्या को 2 से गुणा किया जाता है। 48 * 2 = 96।展"
  },
  {
    id: "deled-q-12",
    testId: deledTestId,
    type: "single",
    subject: "Logical & Analytical Reasoning ||| तार्किक एवं विश्लेषणात्मक क्षमता",
    question: "If 'COB' is coded as 3152, how is 'DELED' coded? ||| यदि 'COB' को 3152 के रूप में कोडित किया जाता है, तो 'DELED' को कैसे कोडित किया जाएगा?",
    options: ["451254", "451252", "451253", "451255"],
    correctAnswer: "451254",
    marks: 1,
    negativeMarks: 0,
    explanation: "Each letter is represented by its English alphabetical position: C=3, O=15, B=2. Likewise, D=4, E=5, L=12, E=5, D=4. ||| प्रत्येक अक्षर को उसके वर्णमाला क्रम में रखा गया है: C=3, O=15, B=2. इसी प्रकार D=4, E=5, L=12, E=5, D=4।"
  }
];

db.tests.push(deledTest);
db.questions.push(...deledQuestions);

fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(db, null, 2), "utf8");
console.log("Successfully added Bihar D.El.Ed exam test and questions to mockDb.json!");
