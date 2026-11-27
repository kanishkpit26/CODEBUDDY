import {
  LanguageOption,
  PracticeChallenge,
  StructuredLesson,
  TopicBlueprint,
} from '../types/codebuddy';

export const CORE_LANGUAGES: LanguageOption[] = [
  {
    id: 'python',
    name: 'Python',
    tagline: 'Readable, versatile, ideal for beginners & AI',
    accentColor: 'text-blue-600 dark:text-cyan-400',
    topic10Title: 'Decorators, Generators & List Comprehensions',
    topic11Title: 'Object-Oriented Programming (Classes & Objects)',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    tagline: 'Interactive web logic, DOM & full-stack apps',
    accentColor: 'text-amber-600 dark:text-amber-400',
    topic10Title: 'Closures, Promises & Async/Await',
    topic11Title: 'Object-Oriented Programming & Prototypes',
  },
  {
    id: 'c',
    name: 'C',
    tagline: 'Foundational systems language & memory mastery',
    accentColor: 'text-sky-600 dark:text-sky-400',
    topic10Title: 'Pointers & Memory Addresses',
    topic11Title: 'Structures (structs) & Modular Design',
  },
  {
    id: 'cpp',
    name: 'C++',
    tagline: 'High-performance software, games & STL',
    accentColor: 'text-indigo-600 dark:text-indigo-400',
    topic10Title: 'Pointers, References & Smart Memory',
    topic11Title: 'Object-Oriented Programming (Classes & Inheritance)',
  },
  {
    id: 'java',
    name: 'Java',
    tagline: 'Strongly typed, cross-platform enterprise & Android',
    accentColor: 'text-rose-600 dark:text-rose-400',
    topic10Title: 'Generics, Collections & Exception Handling',
    topic11Title: 'Object-Oriented Programming (Classes & Interfaces)',
  },
  {
    id: 'html',
    name: 'HTML',
    tagline: 'Semantic structure & accessibility for the web',
    accentColor: 'text-orange-600 dark:text-orange-400',
    topic8Title: 'Lists, Tables & Structured Collections',
    topic9Title: 'Text Formatting, Links & Attributes',
    topic10Title: 'Semantic Tags, Forms & Accessibility (ARIA)',
    topic11Title: 'Component Structure & Document Hierarchy',
  },
  {
    id: 'css',
    name: 'CSS',
    tagline: 'Visual layout, responsive design & animations',
    accentColor: 'text-purple-600 dark:text-purple-400',
    topic8Title: 'Flexbox & CSS Grid Layouts',
    topic9Title: 'Typography, Fonts & Text Styling',
    topic10Title: 'Custom Properties, Selectors & Specificity',
    topic11Title: 'Modular CSS Architecture & Component Patterns',
  },
];

export const EXPANDABLE_LANGUAGES: string[] = [
  'TypeScript',
  'Go',
  'Rust',
  'SQL',
  'Swift',
  'Kotlin',
  'PHP',
  'Ruby',
];

export function getTopicsForLanguage(languageName: string): TopicBlueprint[] {
  const matched = CORE_LANGUAGES.find(
    (l) => l.name.toLowerCase() === languageName.trim().toLowerCase()
  );

  const isHtml = languageName.trim().toLowerCase() === 'html';
  const isCss = languageName.trim().toLowerCase() === 'css';

  return [
    {
      number: 1,
      id: 'intro-programming',
      title: 'Introduction to Programming',
      shortDescription: `How ${languageName} works and writing your first program.`,
    },
    {
      number: 2,
      id: 'fundamentals',
      title: 'Programming Fundamentals',
      shortDescription: `Core syntax rules, structure, and execution flow in ${languageName}.`,
    },
    {
      number: 3,
      id: 'variables-data-types',
      title: isHtml
        ? 'Elements, Tags & Content Types'
        : isCss
          ? 'CSS Properties, Units & Color Values'
          : 'Variables and Data Types',
      shortDescription: isHtml
        ? 'Understanding elements, attributes, and document content.'
        : isCss
          ? 'Working with lengths, colors, percentages, and units.'
          : `Storing numbers, text, and booleans cleanly in ${languageName}.`,
    },
    {
      number: 4,
      id: 'operators',
      title: isHtml
        ? 'Attributes, Media & Hyperlinks'
        : isCss
          ? 'Selectors, Combinators & Pseudo-Classes'
          : 'Operators',
      shortDescription: isHtml
        ? 'Connecting pages and embedding rich media.'
        : isCss
          ? 'Targeting exact elements with precision rules.'
          : `Arithmetic, comparison, and logical operations in ${languageName}.`,
    },
    {
      number: 5,
      id: 'conditionals',
      title: isHtml
        ? 'Form Validation & Input Constraints'
        : isCss
          ? 'Media Queries & Conditional Responsive Rules'
          : 'Conditional Statements',
      shortDescription: isCss
        ? 'Adapting layouts across mobile, tablet, and desktop screens.'
        : `Making decisions with branching logic in ${languageName}.`,
    },
    {
      number: 6,
      id: 'loops',
      title: isHtml
        ? 'Repeating Data with Lists & Tables'
        : isCss
          ? 'CSS Transitions & Keyframe Loops'
          : 'Loops',
      shortDescription: isCss
        ? 'Smooth motion and repeated animation keyframes.'
        : `Repeating actions cleanly without duplicating code.`,
    },
    {
      number: 7,
      id: 'functions',
      title: isHtml
        ? 'Interactive Templates & Reusable Blocks'
        : isCss
          ? 'CSS Functions (calc, clamp, var, min/max)'
          : 'Functions',
      shortDescription: `Breaking problems into reusable, testable building blocks.`,
    },
    {
      number: 8,
      id: 'arrays',
      title: matched?.topic8Title || 'Arrays',
      shortDescription: `Organizing collections and multi-item structures.`,
    },
    {
      number: 9,
      id: 'strings',
      title: matched?.topic9Title || 'Strings',
      shortDescription: `Handling, slicing, and formatting text effectively.`,
    },
    {
      number: 10,
      id: 'language-advanced',
      title:
        matched?.topic10Title ||
        `Language-Specific Concepts in ${languageName}`,
      shortDescription: `Essential idioms and deeper mechanics unique to ${languageName}.`,
    },
    {
      number: 11,
      id: 'oop',
      title:
        matched?.topic11Title ||
        'Object-Oriented Programming',
      shortDescription: `Modeling real-world entities, encapsulation, and clean structure.`,
    },
    {
      number: 12,
      id: 'advanced-concepts',
      title: 'Advanced Programming Concepts',
      shortDescription: `Error handling, performance, modularity, and production habits.`,
    },
  ];
}

export const STARTER_LESSONS: Record<string, StructuredLesson> = {
  'Python:Beginner:variables-data-types': {
    conceptIntroduction:
      'Every useful program remembers information—like a player’s score, a student’s name, or whether a task is complete. In Python, variables act as labeled containers that hold values, and data types tell Python what kind of value is inside.',
    simpleDefinition:
      'A variable is a named reference to a value stored in memory. A data type classifies that value (such as integer, decimal number, text string, or boolean true/false) so Python knows what operations are allowed on it.',
    whyItIsUsed:
      'Without variables and data types, you could not store user input, update scores, calculate totals, or compare values. Strong awareness of types prevents subtle bugs like accidentally adding text to a number.',
    howItWorks:
      'Python uses dynamic typing: when you write `score = 10`, Python creates an integer object `10` in memory and binds the label `score` to it. You can inspect any variable’s type anytime using `type(variable)`.',
    syntax: `variable_name = value\n# Common types:\nage = 18            # int (whole number)\ngpa = 3.85          # float (decimal)\nname = "Aarav"      # str (text)\nis_ready = True     # bool (True or False)`,
    stepByStepExplanation: [
      'Choose a descriptive, lowercase snake_case name such as `student_name` or `total_points`.',
      'Use a single `=` sign (assignment operator) to bind the name on the left to the value on the right.',
      'Wrap text in single or double quotes (`"Python"`), and leave numbers unquoted (`42`, `3.14`).',
      'Use `True` or `False` (capitalized) for yes/no boolean flags.',
      'Pass variables into `print()` or arithmetic expressions to read and update them.',
    ],
    simpleExample: {
      title: 'Storing and Updating Student Score',
      code: `student_name = "Maya"\nbase_score = 40\nbonus = 15\ntotal_score = base_score + bonus\nis_passing = total_score >= 50\n\nprint(student_name)\nprint(total_score)\nprint(is_passing)`,
      caption: 'Variables hold strings, integers, and booleans, and update cleanly.',
    },
    realWorldExample: {
      scenario: 'E-commerce Checkout Cart Summary',
      code: `item_name = "Mechanical Keyboard"\nunit_price = 79.50\nquantity = 2\nfree_shipping = (unit_price * quantity) >= 100\n\ntotal = unit_price * quantity\nprint(f"{quantity}x {item_name}: \${total:.2f}")\nprint("Free shipping:", free_shipping)`,
      explanation:
        'Real checkout systems combine strings for item labels, floats for prices, integers for quantities, and booleans for shipping eligibility.',
    },
    executionSteps: [
      {
        stepNumber: 1,
        lineDescription: 'student_name = "Maya" — creates string variable',
        variables: 'student_name = "Maya"',
        outputSoFar: '(no output yet)',
      },
      {
        stepNumber: 2,
        lineDescription: 'base_score = 40; bonus = 15 — stores integer values',
        variables: 'student_name = "Maya", base_score = 40, bonus = 15',
        outputSoFar: '(no output yet)',
      },
      {
        stepNumber: 3,
        lineDescription: 'total_score = base_score + bonus — evaluates 40 + 15 = 55',
        variables: 'total_score = 55',
        outputSoFar: '(no output yet)',
      },
      {
        stepNumber: 4,
        lineDescription: 'is_passing = total_score >= 50 — evaluates 55 >= 50 -> True',
        variables: 'total_score = 55, is_passing = True',
        outputSoFar: '(no output yet)',
      },
      {
        stepNumber: 5,
        lineDescription: 'print() statements display values in order',
        variables: 'student_name = "Maya", total_score = 55, is_passing = True',
        outputSoFar: 'Maya\n55\nTrue',
      },
    ],
    expectedOutput: `Maya\n55\nTrue`,
    commonMistakes: [
      {
        mistake: 'Adding a string and an integer directly: `"Score: " + 50`',
        whyItFails: 'Python refuses to guess whether `+` means math addition or text joining across mismatched types (TypeError).',
        fix: 'Use an f-string `f"Score: {50}"` or convert explicitly with `str(50)`.',
      },
      {
        mistake: 'Using lowercase `true` or `false`',
        whyItFails: 'Python booleans are case-sensitive (`True` and `False`); lowercase raises a `NameError`.',
        fix: 'Always capitalize `True` and `False`.',
      },
      {
        mistake: 'Starting a variable name with a number like `1st_place = "Sam"`',
        whyItFails: 'Variable identifiers cannot begin with digits in Python.',
        fix: 'Write `first_place = "Sam"` or `place_1 = "Sam"`.',
      },
    ],
    practiceQuestions: [
      {
        prompt: 'Create variables for a book title, page count, and rating (decimal), then print a formatted summary sentence.',
        hint: 'Use `f"{title} has {pages} pages and a {rating} rating."`',
        sampleAnswer: `title = "Clean Code"\npages = 464\nrating = 4.8\nprint(f"{title} has {pages} pages and a {rating} rating.")`,
      },
      {
        prompt: 'Given `price = "25"` (as a string) and `tax = 5`, compute the numeric sum `30`.',
        hint: 'Convert `"25"` to an integer using `int(price)`.',
        sampleAnswer: `price = "25"\ntax = 5\ntotal = int(price) + tax\nprint(total)`,
      },
    ],
    knowledgeCheck: [
      {
        question: 'Which Python line creates a float data type?',
        options: ['count = 12', 'count = "12.0"', 'count = 12.0', 'count = True'],
        correctIndex: 2,
        explanation: 'Unquoted numbers with a decimal point (`12.0`) are stored as `float`. Quotes make it a `str`.',
      },
      {
        question: 'What happens if you run `print("Age: " + 18)` in Python?',
        options: [
          'It prints Age: 18',
          'It raises a TypeError',
          'It prints 18',
          'It converts 18 to a boolean',
        ],
        correctIndex: 1,
        explanation: 'Python raises a `TypeError` when concatenating `str` and `int` without `str()` or an f-string.',
      },
      {
        question: 'Which variable name is valid in Python?',
        options: ['2fast', 'user-name', 'max_score', 'class'],
        correctIndex: 2,
        explanation: '`max_score` uses letters and underscore. Variable names cannot start with digits, contain `-`, or use reserved keywords like `class`.',
      },
    ],
  },
  'Python:Beginner:intro-programming': {
    conceptIntroduction:
      'Programming is the craft of giving a computer clear, step-by-step instructions to solve problems. Python is famous for reading almost like plain English, making it one of the best languages for starting your coding journey.',
    simpleDefinition:
      'A program is a sequence of instructions written in a programming language that a computer executes from top to bottom (unless told to branch or repeat).',
    whyItIsUsed:
      'Python powers web servers, data science, automation scripts, and artificial intelligence because it lets developers express ideas quickly with minimal boilerplate.',
    howItWorks:
      'When you run a Python file, the Python interpreter reads your code line by line, translates each instruction into bytecode, and executes it immediately.',
    syntax: `# Comments start with #\nprint("Hello, CODEBUDDY!")`,
    stepByStepExplanation: [
      'Lines starting with `#` are comments for humans—Python skips them during execution.',
      '`print(...)` is a built-in function that displays output to the console.',
      'Text inside `print()` must be wrapped in matching quotes (`"..."` or `\'...\'`).',
      'Python executes statements from top to bottom, one line at a time.',
    ],
    simpleExample: {
      title: 'Your First Personalized Greeting',
      code: `# Greet the learner\nname = "Alex"\nprint("Welcome to Python,")\nprint(name)`,
      caption: 'Two sequential print calls output text line by line.',
    },
    realWorldExample: {
      scenario: 'Automated Daily Morning Summary Script',
      code: `user = "Jordan"\ntasks_due = 3\nprint("Good morning,", user)\nprint("Tasks scheduled today:", tasks_due)`,
      explanation:
        'Automation tools start with simple scripts that gather values and format readable messages for users.',
    },
    executionSteps: [
      {
        stepNumber: 1,
        lineDescription: '# Greet the learner — comment skipped by interpreter',
        variables: '(none)',
        outputSoFar: '(no output yet)',
      },
      {
        stepNumber: 2,
        lineDescription: 'name = "Alex" — stores "Alex" in variable name',
        variables: 'name = "Alex"',
        outputSoFar: '(no output yet)',
      },
      {
        stepNumber: 3,
        lineDescription: 'print("Welcome to Python,") — outputs first line',
        variables: 'name = "Alex"',
        outputSoFar: 'Welcome to Python,',
      },
      {
        stepNumber: 4,
        lineDescription: 'print(name) — reads name and prints Alex',
        variables: 'name = "Alex"',
        outputSoFar: 'Welcome to Python,\nAlex',
      },
    ],
    expectedOutput: `Welcome to Python,\nAlex`,
    commonMistakes: [
      {
        mistake: 'Forgetting quotes around text: `print(Hello)`',
        whyItFails: 'Without quotes, Python thinks `Hello` is a variable name and throws a `NameError`.',
        fix: 'Wrap literal text in quotes: `print("Hello")`.',
      },
      {
        mistake: 'Adding unexpected spaces at the start of a line',
        whyItFails: 'Python uses indentation to group code blocks; stray leading spaces trigger an `IndentationError`.',
        fix: 'Keep top-level statements aligned to column 1.',
      },
    ],
    practiceQuestions: [
      {
        prompt: 'Write a 3-line Python program that prints your favorite programming goal and why you want to learn it.',
        hint: 'Use two `print()` calls with clear quoted strings.',
        sampleAnswer: `print("Goal: Build my first web app")\nprint("Reason: Solve everyday problems with code")`,
      },
    ],
    knowledgeCheck: [
      {
        question: 'What does `#` do at the beginning of a line in Python?',
        options: [
          'It runs the line faster',
          'It marks a comment that Python ignores',
          'It prints text in bold',
          'It ends the program',
        ],
        correctIndex: 1,
        explanation: '`#` creates a single-line comment for human readers; Python ignores comments at runtime.',
      },
      {
        question: 'In what order does Python normally execute statements?',
        options: ['Bottom to top', 'Randomly', 'Top to bottom', 'Alphabetically'],
        correctIndex: 2,
        explanation: 'Unless control flow (conditionals, loops, functions) redirects it, execution runs top to bottom.',
      },
    ],
  },
  'JavaScript:Beginner:intro-programming': {
    conceptIntroduction:
      'JavaScript is the programming language of the web. Every time you click a button, see live form feedback, or interact with a dynamic web page, JavaScript is running behind the scenes.',
    simpleDefinition:
      'A JavaScript program is a set of instructions executed by a browser or Node.js runtime to compute values, update the page, and respond to user actions.',
    whyItIsUsed:
      'JavaScript runs everywhere—browsers, servers (Node.js), mobile apps, and desktop tools—making it one of the most practical languages to learn.',
    howItWorks:
      'A JavaScript engine (like V8 in Chrome) reads your script, compiles it on the fly, and executes each statement sequentially from top to bottom.',
    syntax: `// Single-line comment\nconsole.log("Hello, CODEBUDDY!");`,
    stepByStepExplanation: [
      'Comments start with `//` and are ignored by the JavaScript engine.',
      'Declare variables with `let` (reassignable) or `const` (constant).',
      'Use `console.log(...)` to print output to the developer console.',
      'End statements cleanly with semicolons `;` for clarity.',
    ],
    simpleExample: {
      title: 'Greeting in the Console',
      code: `const learner = "Maya";\nconsole.log("Welcome to JavaScript,");\nconsole.log(learner);`,
      caption: 'Stores a name in a constant and prints two lines.',
    },
    realWorldExample: {
      scenario: 'Welcome Banner Logic',
      code: `const user = "Sam";\nconst unreadMessages = 2;\nconsole.log(\`Hello \${user}, you have \${unreadMessages} new messages.\`);`,
      explanation: 'Template literals with backticks make dynamic user messages clean and readable.',
    },
    executionSteps: [
      { stepNumber: 1, lineDescription: 'const learner = "Maya" — binds "Maya"', variables: 'learner = "Maya"', outputSoFar: '(no output yet)' },
      { stepNumber: 2, lineDescription: 'console.log("Welcome to JavaScript,")', variables: 'learner = "Maya"', outputSoFar: 'Welcome to JavaScript,' },
      { stepNumber: 3, lineDescription: 'console.log(learner) — reads learner', variables: 'learner = "Maya"', outputSoFar: 'Welcome to JavaScript,\nMaya' },
    ],
    expectedOutput: 'Welcome to JavaScript,\nMaya',
    commonMistakes: [
      {
        mistake: 'Writing `console.log(Hello)` without quotes',
        whyItFails: 'JavaScript looks for a variable named `Hello` and throws a `ReferenceError`.',
        fix: 'Wrap text in quotes: `console.log("Hello");`.',
      },
    ],
    practiceQuestions: [
      {
        prompt: 'Create a `const` variable for your city and log a welcome message using a template literal.',
        hint: 'Use backticks: `` `Hello from ${city}` ``.',
        sampleAnswer: `const city = "Bengaluru";\nconsole.log(\`Hello from \${city}!\`);`,
      },
    ],
    knowledgeCheck: [
      {
        question: 'Which function prints messages to the JavaScript console?',
        options: ['print()', 'console.log()', 'echo()', 'System.out()'],
        correctIndex: 1,
        explanation: '`console.log()` outputs values to the browser or Node.js console.',
      },
    ],
  },
  'C:Beginner:intro-programming': {
    conceptIntroduction:
      'C is the foundational programming language behind operating systems, embedded devices, and modern compilers. Learning C teaches you how computers really work under the hood.',
    simpleDefinition:
      'A C program is a collection of functions starting at `main()`, compiled directly into fast machine instructions.',
    whyItIsUsed:
      'C delivers unmatched speed, tiny memory footprint, and direct hardware control.',
    howItWorks:
      'You write `.c` source code, a compiler (like GCC) translates it into an executable binary, and the CPU runs `main()` line by line.',
    syntax: `#include <stdio.h>\n\nint main() {\n    printf("Hello, CODEBUDDY!\\n");\n    return 0;\n}`,
    stepByStepExplanation: [
      '`#include <stdio.h>` imports standard input/output functions like `printf`.',
      '`int main()` is the required starting point of every C program.',
      '`printf(...)` prints formatted text; `\\n` moves to a new line.',
      '`return 0;` signals to the operating system that the program finished successfully.',
    ],
    simpleExample: {
      title: 'Your First C Program',
      code: `#include <stdio.h>\n\nint main() {\n    int year = 2026;\n    printf("Welcome to C in %d!\\n", year);\n    return 0;\n}`,
      caption: 'Uses `%d` format specifier to print an integer.',
    },
    realWorldExample: {
      scenario: 'Embedded Sensor Boot Log',
      code: `#include <stdio.h>\n\nint main() {\n    int sensorId = 4;\n    printf("Sensor #%d initialized.\\n", sensorId);\n    return 0;\n}`,
      explanation: 'Microcontrollers and firmware print lightweight diagnostic logs using `printf`.',
    },
    executionSteps: [
      { stepNumber: 1, lineDescription: 'Program enters int main()', variables: '(none)', outputSoFar: '(no output yet)' },
      { stepNumber: 2, lineDescription: 'int year = 2026 — allocates integer', variables: 'year = 2026', outputSoFar: '(no output yet)' },
      { stepNumber: 3, lineDescription: 'printf prints formatted string', variables: 'year = 2026', outputSoFar: 'Welcome to C in 2026!' },
      { stepNumber: 4, lineDescription: 'return 0 exits cleanly', variables: 'year = 2026', outputSoFar: 'Welcome to C in 2026!' },
    ],
    expectedOutput: 'Welcome to C in 2026!',
    commonMistakes: [
      {
        mistake: 'Forgetting the semicolon `;` at the end of a statement',
        whyItFails: 'C requires `;` to terminate every statement; omitting it causes a compile error.',
        fix: 'End statements like `printf("Hi");` and `return 0;` with `;`.',
      },
    ],
    practiceQuestions: [
      {
        prompt: 'Write a C program that stores your lucky number in an `int` and prints it with `printf`.',
        hint: 'Use `%d` inside `printf("Lucky number: %d\\n", num);`.',
        sampleAnswer: `#include <stdio.h>\nint main() {\n    int num = 7;\n    printf("Lucky number: %d\\n", num);\n    return 0;\n}`,
      },
    ],
    knowledgeCheck: [
      {
        question: 'Which function is the entry point of every standard C program?',
        options: ['start()', 'init()', 'main()', 'run()'],
        correctIndex: 2,
        explanation: 'Execution always begins inside `main()`.',
      },
    ],
  },
  'C++:Beginner:intro-programming': {
    conceptIntroduction:
      'C++ builds on C by adding high-level abstractions like streams, strings, and object-oriented programming while keeping blazing-fast native performance.',
    simpleDefinition:
      'A C++ program compiles into native machine code and begins execution in `main()`, using `std::cout` for console output.',
    whyItIsUsed:
      'C++ powers game engines, competitive programming, browsers, and real-time systems.',
    howItWorks:
      'Including `<iostream>` gives access to `std::cout` and the insertion operator `<<` to stream data to the screen.',
    syntax: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, CODEBUDDY!" << endl;\n    return 0;\n}`,
    stepByStepExplanation: [
      '`#include <iostream>` loads input and output stream tools.',
      '`int main()` defines where the program starts running.',
      '`cout << ...` sends text or variables to standard output.',
      '`endl` inserts a newline and flushes output.',
    ],
    simpleExample: {
      title: 'First C++ Output',
      code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    string name = "Leo";\n    cout << "Welcome to C++, " << name << endl;\n    return 0;\n}`,
      caption: 'Chains text and a string variable using `<<`.',
    },
    realWorldExample: {
      scenario: 'Game Frame Counter Log',
      code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int fps = 60;\n    cout << "Target Frame Rate: " << fps << " FPS" << endl;\n    return 0;\n}`,
      explanation: 'Game engines log performance targets using fast C++ streams.',
    },
    executionSteps: [
      { stepNumber: 1, lineDescription: 'Enter main()', variables: '(none)', outputSoFar: '(no output yet)' },
      { stepNumber: 2, lineDescription: 'string name = "Leo"', variables: 'name = "Leo"', outputSoFar: '(no output yet)' },
      { stepNumber: 3, lineDescription: 'cout streams text and name', variables: 'name = "Leo"', outputSoFar: 'Welcome to C++, Leo' },
    ],
    expectedOutput: 'Welcome to C++, Leo',
    commonMistakes: [
      {
        mistake: 'Using `>>` instead of `<<` with `cout`',
        whyItFails: '`<<` inserts into output (`cout`), whereas `>>` extracts from input (`cin`).',
        fix: 'Remember: `cout << value;` (arrows point toward `cout`).',
      },
    ],
    practiceQuestions: [
      {
        prompt: 'Write a C++ program that prints your name and current learning goal on two lines.',
        hint: 'Use `endl` or `\\n` between lines.',
        sampleAnswer: `#include <iostream>\nusing namespace std;\nint main() {\n    cout << "Name: Priya" << endl;\n    cout << "Goal: Master Algorithms" << endl;\n    return 0;\n}`,
      },
    ],
    knowledgeCheck: [
      {
        question: 'Which header provides `cout` in C++?',
        options: ['<stdio.h>', '<iostream>', '<string>', '<cmath>'],
        correctIndex: 1,
        explanation: '`#include <iostream>` defines `std::cout` and `std::cin`.',
      },
    ],
  },
  'Java:Beginner:intro-programming': {
    conceptIntroduction:
      'Java is an object-oriented, cross-platform language built around the motto "Write Once, Run Anywhere." Every Java program lives inside a class.',
    simpleDefinition:
      'A Java program is organized into classes, and execution starts at `public static void main(String[] args)`.',
    whyItIsUsed:
      'Java is widely used for backend APIs, Android apps, enterprise software, and university CS courses.',
    howItWorks:
      'The Java compiler (`javac`) turns `.java` files into bytecode (`.class`), which the Java Virtual Machine (JVM) runs on any operating system.',
    syntax: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, CODEBUDDY!");\n    }\n}`,
    stepByStepExplanation: [
      'Every Java program must wrap code inside a `class` block.',
      'The JVM looks specifically for `public static void main(String[] args)` to start.',
      '`System.out.println(...)` prints a line of text to the console.',
    ],
    simpleExample: {
      title: 'Your First Java Class',
      code: `public class Main {\n    public static void main(String[] args) {\n        String language = "Java";\n        System.out.println("Learning " + language + "!");\n    }\n}`,
      caption: 'Prints a message combining text and a `String` variable.',
    },
    realWorldExample: {
      scenario: 'Server Startup Status',
      code: `public class ServerBoot {\n    public static void main(String[] args) {\n        int port = 8080;\n        System.out.println("Service ready on port " + port);\n    }\n}`,
      explanation: 'Enterprise Java services print startup diagnostics during boot.',
    },
    executionSteps: [
      { stepNumber: 1, lineDescription: 'JVM invokes main()', variables: '(none)', outputSoFar: '(no output yet)' },
      { stepNumber: 2, lineDescription: 'String language = "Java"', variables: 'language = "Java"', outputSoFar: '(no output yet)' },
      { stepNumber: 3, lineDescription: 'System.out.println prints line', variables: 'language = "Java"', outputSoFar: 'Learning Java!' },
    ],
    expectedOutput: 'Learning Java!',
    commonMistakes: [
      {
        mistake: 'Writing `system.out.println` with a lowercase `s`',
        whyItFails: 'Java is strictly case-sensitive; `System` is a built-in class and must start with capital `S`.',
        fix: 'Write `System.out.println(...)`.',
      },
    ],
    practiceQuestions: [
      {
        prompt: 'Write a Java `main` method that stores an integer `score = 100` and prints `"Score: 100"`.',
        hint: 'Use `System.out.println("Score: " + score);`.',
        sampleAnswer: `public class Main {\n    public static void main(String[] args) {\n        int score = 100;\n        System.out.println("Score: " + score);\n    }\n}`,
      },
    ],
    knowledgeCheck: [
      {
        question: 'What runs compiled Java bytecode across different operating systems?',
        options: ['HTML Engine', 'JVM (Java Virtual Machine)', 'CSS Parser', 'GCC Linker'],
        correctIndex: 1,
        explanation: 'The Java Virtual Machine (JVM) executes compiled `.class` bytecode on any OS.',
      },
    ],
  },
  'HTML:Beginner:intro-programming': {
    conceptIntroduction:
      'HTML (HyperText Markup Language) gives structure and meaning to every page on the web—headings, paragraphs, buttons, images, and links.',
    simpleDefinition:
      'HTML uses angle-bracket tags like `<h1>` and `<p>` to describe the structure of a document to web browsers.',
    whyItIsUsed:
      'Every website relies on HTML as its skeleton so browsers, search engines, and screen readers understand the page.',
    howItWorks:
      'The browser parses HTML top to bottom and builds the Document Object Model (DOM) tree that renders on screen.',
    syntax: `<!DOCTYPE html>\n<html>\n  <body>\n    <h1>Hello, CODEBUDDY!</h1>\n    <p>My first web page.</p>\n  </body>\n</html>`,
    stepByStepExplanation: [
      '`<!DOCTYPE html>` tells the browser to use modern HTML5.',
      '`<html>` wraps the whole document; `<body>` holds visible content.',
      'Tags usually come in pairs: an opening `<p>` and closing `</p>`.',
    ],
    simpleExample: {
      title: 'Simple Profile Card Markup',
      code: `<section>\n  <h1>Aarav Patel</h1>\n  <p>Aspiring Web Developer</p>\n</section>`,
      caption: 'Uses semantic `<section>`, heading `<h1>`, and paragraph `<p>`.',
    },
    realWorldExample: {
      scenario: 'Article Header Structure',
      code: `<article>\n  <h1>Getting Started with Web Design</h1>\n  <p>Clean structure makes websites accessible to everyone.</p>\n</article>`,
      explanation: 'News sites and blogs wrap posts in `<article>` for clear document semantics.',
    },
    executionSteps: [
      { stepNumber: 1, lineDescription: 'Browser reads <section>', variables: 'DOM: section node', outputSoFar: '(container opened)' },
      { stepNumber: 2, lineDescription: 'Renders <h1>Aarav Patel</h1>', variables: 'DOM: h1 inside section', outputSoFar: 'Aarav Patel (Heading)' },
      { stepNumber: 3, lineDescription: 'Renders <p>Aspiring Web Developer</p>', variables: 'DOM: p inside section', outputSoFar: 'Aarav Patel\nAspiring Web Developer' },
    ],
    expectedOutput: 'Aarav Patel (Large Heading)\nAspiring Web Developer (Paragraph)',
    commonMistakes: [
      {
        mistake: 'Forgetting the closing slash `</h1>`',
        whyItFails: 'Unclosed tags cause subsequent elements to inherit the wrong styling or nesting.',
        fix: 'Always close paired tags like `<h1>...</h1>`.',
      },
    ],
    practiceQuestions: [
      {
        prompt: 'Write HTML markup for a page section with an `<h2>` title and two `<p>` paragraphs.',
        hint: 'Wrap them inside `<section>...</section>`.',
        sampleAnswer: `<section>\n  <h2>My Goals</h2>\n  <p>Learn HTML semantics.</p>\n  <p>Style pages with CSS.</p>\n</section>`,
      },
    ],
    knowledgeCheck: [
      {
        question: 'Which HTML element wraps the main visible content of a web page?',
        options: ['<head>', '<body>', '<meta>', '<title>'],
        correctIndex: 1,
        explanation: 'The `<body>` element contains all visible text, images, and UI.',
      },
    ],
  },
  'CSS:Beginner:intro-programming': {
    conceptIntroduction:
      'CSS (Cascading Style Sheets) controls how HTML elements look—colors, fonts, spacing, responsive layouts, and smooth transitions.',
    simpleDefinition:
      'CSS consists of rules that match HTML elements with a selector and apply `property: value;` visual declarations.',
    whyItIsUsed:
      'Separating content (HTML) from presentation (CSS) lets you design clean, responsive interfaces without duplicating layout code.',
    howItWorks:
      'The browser matches each CSS selector against the DOM, resolves specificity rules ("the cascade"), and paints pixels onto the screen.',
    syntax: `selector {\n  property: value;\n}`,
    stepByStepExplanation: [
      'Write a selector (`h1`, `.card`, `#header`) to target elements.',
      'Open curly braces `{ ... }` to hold declarations.',
      'Write `property: value;` pairs ended with semicolons.',
    ],
    simpleExample: {
      title: 'Styling a Heading and Button',
      code: `h1 {\n  color: #1e3a8a;\n  font-size: 32px;\n}\n.btn {\n  background-color: #2563eb;\n  color: #ffffff;\n  padding: 10px 20px;\n  border-radius: 8px;\n}`,
      caption: 'Applies navy typography and a clean electric-blue button style.',
    },
    realWorldExample: {
      scenario: 'Clean Card Container Styling',
      code: `.lesson-card {\n  background-color: #ffffff;\n  border: 1px solid #e2e8f0;\n  border-radius: 16px;\n  padding: 24px;\n}`,
      explanation: 'Modern web apps use reusable `.card` classes for consistent spacing and borders.',
    },
    executionSteps: [
      { stepNumber: 1, lineDescription: 'Browser finds all <h1> elements', variables: 'selector = h1', outputSoFar: 'h1 text turns deep navy' },
      { stepNumber: 2, lineDescription: 'Finds elements with class="btn"', variables: 'selector = .btn', outputSoFar: 'Button receives blue background & padding' },
    ],
    expectedOutput: 'Navy 32px heading + rounded blue button with white text',
    commonMistakes: [
      {
        mistake: 'Forgetting units on lengths: `padding: 20;`',
        whyItFails: 'Except for `0`, CSS ignores numbers without units like `px`, `rem`, or `%`.',
        fix: 'Specify units clearly: `padding: 20px;`.',
      },
    ],
    practiceQuestions: [
      {
        prompt: 'Write a CSS rule for `.notice` with `padding: 16px`, `border-radius: 12px`, and a slate text color `#334155`.',
        hint: 'Use `.notice { ... }` with semicolons after every declaration.',
        sampleAnswer: `.notice {\n  color: #334155;\n  padding: 16px;\n  border-radius: 12px;\n}`,
      },
    ],
    knowledgeCheck: [
      {
        question: 'Which character starts a class selector in CSS?',
        options: ['#', '.', '@', '$'],
        correctIndex: 1,
        explanation: 'A dot `.` selects by class (e.g. `.btn`), while `#` selects by ID.',
      },
    ],
  },
};

export const PRACTICE_CHALLENGES: PracticeChallenge[] = [
  {
    id: 'py-easy-even-sum',
    language: 'Python',
    difficulty: 'Easy',
    topic: 'Loops & Conditionals',
    title: 'Sum of Even Numbers',
    description:
      'Write a function `sum_evens(n)` that takes a positive integer `n` and returns the sum of all even integers from `1` up to `n` (inclusive).',
    requirements: [
      'Define a function named `sum_evens(n)`',
      'Iterate through numbers from 1 to n (inclusive)',
      'Include only even numbers (`num % 2 == 0`)',
      'Return the total sum (return 0 if n < 2)',
    ],
    starterCode: `def sum_evens(n):\n    # Write your loop and condition here\n    total = 0\n    \n    return total\n\nprint(sum_evens(6))  # Expected: 12`,
    expectedSampleOutput: '12',
    hints: [
      'Use `range(1, n + 1)` so `n` itself is included in the loop.',
      'Check `if num % 2 == 0:` before adding `num` to `total`.',
    ],
  },
  {
    id: 'js-medium-palindrome',
    language: 'JavaScript',
    difficulty: 'Medium',
    topic: 'Strings & Functions',
    title: 'Clean Palindrome Checker',
    description:
      'Write a JavaScript function `isPalindrome(text)` that ignores spaces and letter casing, and returns `true` if `text` reads the same forwards and backwards.',
    requirements: [
      'Define `isPalindrome(text)` returning a boolean',
      'Normalize casing with `.toLowerCase()`',
      'Remove spaces before comparing characters',
      'Verify both `"Race car"` (true) and `"code"` (false)',
    ],
    starterCode: `function isPalindrome(text) {\n  // Normalize and compare characters\n  \n}\n\nconsole.log(isPalindrome("Race car")); // true\nconsole.log(isPalindrome("code"));     // false`,
    expectedSampleOutput: 'true\nfalse',
    hints: [
      'Try `const clean = text.toLowerCase().replaceAll(" ", "");`.',
      'Compare `clean` against `clean.split("").reverse().join("")` or use two pointers.',
    ],
  },
  {
    id: 'c-hard-reverse-array',
    language: 'C',
    difficulty: 'Hard',
    topic: 'Arrays & Pointers',
    title: 'In-Place Array Reversal',
    description:
      'Write a C function `reverseArray(int *arr, int size)` that reverses an integer array in-place without allocating a second array.',
    requirements: [
      'Swap elements from both ends moving toward the center',
      'Modify the original array in-place (O(1) extra space)',
      'Handle both even and odd array lengths safely',
    ],
    starterCode: `#include <stdio.h>\n\nvoid reverseArray(int *arr, int size) {\n    // Use two index or pointer positions (left and right)\n    \n}\n\nint main() {\n    int nums[] = {10, 20, 30, 40, 50};\n    reverseArray(nums, 5);\n    for (int i = 0; i < 5; i++) printf("%d ", nums[i]);\n    return 0;\n}`,
    expectedSampleOutput: '50 40 30 20 10',
    hints: [
      'Initialize `int left = 0, right = size - 1;` and loop `while (left < right)`.',
      'Use a temporary `int temp = arr[left];` to swap `arr[left]` and `arr[right]`.',
    ],
  },
  {
    id: 'cpp-medium-max-subarray',
    language: 'C++',
    difficulty: 'Medium',
    topic: 'Arrays & Algorithms',
    title: 'Find Second Largest Distinct Element',
    description:
      'Write a C++ function `secondLargest(const vector<int>& nums)` that finds the second largest distinct integer in a vector in a single pass.',
    requirements: [
      'Track `largest` and `second` carefully',
      'Ignore duplicate values equal to `largest`',
      'Return `-1` if fewer than two distinct numbers exist',
    ],
    starterCode: `#include <iostream>\n#include <vector>\n#include <climits>\nusing namespace std;\n\nint secondLargest(const vector<int>& nums) {\n    // Implement single-pass scan\n    \n}\n\nint main() {\n    cout << secondLargest({12, 35, 1, 10, 34, 35}) << endl;\n    return 0;\n}`,
    expectedSampleOutput: '34',
    hints: [
      'Initialize both trackers to `INT_MIN`.',
      'When `x > largest`, shift `second = largest` before updating `largest = x`.',
    ],
  },
];

export interface AnalysisSample {
  id: string;
  label: string;
  language: string;
  code: string;
}

export const ANALYSIS_SAMPLES: AnalysisSample[] = [
  {
    id: 'py-loop-bug',
    label: 'Python: Average Score Bug',
    language: 'Python',
    code: `def calculate_average(scores):\n    total = 0\n    for i in range(1, len(scores)):\n        total += scores[i]\n    return total / len(scores)\n\nprint(calculate_average([80, 90, 100]))\nprint(calculate_average([]))`,
  },
  {
    id: 'js-async-bug',
    label: 'JavaScript: Mutating & Off-by-One',
    language: 'JavaScript',
    code: `function findMax(numbers) {\n  let max = 0;\n  for (let i = 0; i <= numbers.length; i++) {\n    if (numbers[i] > max) {\n      max = numbers[i];\n    }\n  }\n  return max;\n}\n\nconsole.log(findMax([-10, -3, -25]));`,
  },
  {
    id: 'c-pointer-bug',
    label: 'C: Uninitialized Pointer & Bounds',
    language: 'C',
    code: `#include <stdio.h>\n\nint main() {\n    int arr[4] = {2, 4, 6, 8};\n    int sum;\n    for (int i = 0; i <= 4; i++) {\n        sum += arr[i];\n    }\n    printf("Sum = %d\\n", sum);\n    return 0;\n}`,
  },
  {
    id: 'css-layout-bug',
    label: 'CSS: Broken Centering & Overflow',
    language: 'CSS',
    code: `.card-grid {\n  display: flex;\n  width: 100vw;\n  padding: 24px;\n}\n.card {\n  width: 33.3%;\n  height: 100;\n  color: #94a3b8;\n  background: #cbd5e1;\n}`,
  },
];
