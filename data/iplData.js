// 10 IPL Teams - 150 Cr Purse each, NO retention
const IPL_TEAMS = [
  { id: 'CSK', name: 'Chennai Super Kings', short: 'CSK', color: '#FDB913', textColor: '#000000', purse: 150.0 },
  { id: 'MI', name: 'Mumbai Indians', short: 'MI', color: '#004BA0', textColor: '#FFFFFF', purse: 150.0 },
  { id: 'RCB', name: 'Royal Challengers Bengaluru', short: 'RCB', color: '#EC1C24', textColor: '#FFFFFF', purse: 150.0 },
  { id: 'KKR', name: 'Kolkata Knight Riders', short: 'KKR', color: '#3A225D', textColor: '#F2C94C', purse: 150.0 },
  { id: 'SRH', name: 'Sunrisers Hyderabad', short: 'SRH', color: '#FF822A', textColor: '#000000', purse: 150.0 },
  { id: 'RR', name: 'Rajasthan Royals', short: 'RR', color: '#EA1A85', textColor: '#FFFFFF', purse: 150.0 },
  { id: 'DC', name: 'Delhi Capitals', short: 'DC', color: '#0078BC', textColor: '#FFFFFF', purse: 150.0 },
  { id: 'PBKS', name: 'Punjab Kings', short: 'PBKS', color: '#DD1F2D', textColor: '#FFFFFF', purse: 150.0 },
  { id: 'GT', name: 'Gujarat Titans', short: 'GT', color: '#1B2133', textColor: '#B89B5E', purse: 150.0 },
  { id: 'LSG', name: 'Lucknow Super Giants', short: 'LSG', color: '#0057E2', textColor: '#FFFFFF', purse: 150.0 }
];

// 50 Players organized into 5 Sets of 10 Players each (NO retention)
const PLAYERS = [
  // SET 1: MARQUEE (10)
  { id: 'p1', name: 'Virat Kohli', country: 'India', overseas: false, role: 'Batter', set: 'Marquee', basePrice: 2.0, rating: 96, style: 'Right-hand Bat', stats: { mat: 15, runs: 741, avg: '61.75', sr: '154.69', wkts: 0, econ: '-' } },
  { id: 'p2', name: 'Rohit Sharma', country: 'India', overseas: false, role: 'Batter', set: 'Marquee', basePrice: 2.0, rating: 94, style: 'Right-hand Bat', stats: { mat: 14, runs: 417, avg: '32.08', sr: '150.00', wkts: 0, econ: '-' } },
  { id: 'p3', name: 'Jasprit Bumrah', country: 'India', overseas: false, role: 'Bowler', set: 'Marquee', basePrice: 2.0, rating: 97, style: 'Right-arm Fast', stats: { mat: 13, runs: 0, avg: '16.80', sr: '15.5', wkts: 20, econ: '6.48' } },
  { id: 'p4', name: 'MS Dhoni', country: 'India', overseas: false, role: 'Wicketkeeper', set: 'Marquee', basePrice: 2.0, rating: 91, style: 'Right-hand Bat / WK', stats: { mat: 14, runs: 161, avg: '53.67', sr: '220.55', wkts: 0, econ: '-' } },
  { id: 'p5', name: 'Rashid Khan', country: 'Afghanistan', overseas: true, role: 'Bowler', set: 'Marquee', basePrice: 2.0, rating: 95, style: 'Right-arm Legbreak', stats: { mat: 12, runs: 102, avg: '20.40', sr: '145.7', wkts: 10, econ: '8.40' } },
  { id: 'p6', name: 'Pat Cummins', country: 'Australia', overseas: true, role: 'Bowler', set: 'Marquee', basePrice: 2.0, rating: 93, style: 'Right-arm Fast', stats: { mat: 16, runs: 136, avg: '22.67', sr: '143.1', wkts: 18, econ: '9.27' } },
  { id: 'p7', name: 'Hardik Pandya', country: 'India', overseas: false, role: 'All-Rounder', set: 'Marquee', basePrice: 2.0, rating: 93, style: 'Right-hand Bat / Fast-Med', stats: { mat: 14, runs: 216, avg: '18.00', sr: '143.0', wkts: 11, econ: '10.75' } },
  { id: 'p8', name: 'Rishabh Pant', country: 'India', overseas: false, role: 'Wicketkeeper', set: 'Marquee', basePrice: 2.0, rating: 93, style: 'Left-hand Bat / WK', stats: { mat: 13, runs: 446, avg: '40.55', sr: '155.40', wkts: 0, econ: '-' } },
  { id: 'p9', name: 'Jos Buttler', country: 'England', overseas: true, role: 'Wicketkeeper', set: 'Marquee', basePrice: 2.0, rating: 92, style: 'Right-hand Bat / WK', stats: { mat: 11, runs: 359, avg: '39.89', sr: '140.78', wkts: 0, econ: '-' } },
  { id: 'p10', name: 'Suryakumar Yadav', country: 'India', overseas: false, role: 'Batter', set: 'Marquee', basePrice: 2.0, rating: 94, style: 'Right-hand Bat', stats: { mat: 11, runs: 345, avg: '34.50', sr: '167.48', wkts: 0, econ: '-' } },

  // SET 2: BATTERS (10)
  { id: 'p11', name: 'Shubman Gill', country: 'India', overseas: false, role: 'Batter', set: 'Batters', basePrice: 2.0, rating: 92, style: 'Right-hand Bat', stats: { mat: 12, runs: 426, avg: '38.73', sr: '147.40', wkts: 0, econ: '-' } },
  { id: 'p12', name: 'Yashasvi Jaiswal', country: 'India', overseas: false, role: 'Batter', set: 'Batters', basePrice: 2.0, rating: 91, style: 'Left-hand Bat', stats: { mat: 15, runs: 435, avg: '31.07', sr: '155.91', wkts: 0, econ: '-' } },
  { id: 'p13', name: 'Ruturaj Gaikwad', country: 'India', overseas: false, role: 'Batter', set: 'Batters', basePrice: 2.0, rating: 89, style: 'Right-hand Bat', stats: { mat: 14, runs: 583, avg: '53.00', sr: '141.16', wkts: 0, econ: '-' } },
  { id: 'p14', name: 'Travis Head', country: 'Australia', overseas: true, role: 'Batter', set: 'Batters', basePrice: 2.0, rating: 92, style: 'Left-hand Bat', stats: { mat: 15, runs: 567, avg: '40.50', sr: '191.55', wkts: 0, econ: '-' } },
  { id: 'p15', name: 'Shreyas Iyer', country: 'India', overseas: false, role: 'Batter', set: 'Batters', basePrice: 2.0, rating: 90, style: 'Right-hand Bat', stats: { mat: 14, runs: 351, avg: '39.00', sr: '146.86', wkts: 0, econ: '-' } },
  { id: 'p16', name: 'Rinku Singh', country: 'India', overseas: false, role: 'Batter', set: 'Batters', basePrice: 1.5, rating: 88, style: 'Left-hand Bat', stats: { mat: 14, runs: 168, avg: '18.67', sr: '148.67', wkts: 0, econ: '-' } },
  { id: 'p17', name: 'Tilak Varma', country: 'India', overseas: false, role: 'Batter', set: 'Batters', basePrice: 1.5, rating: 87, style: 'Left-hand Bat', stats: { mat: 13, runs: 416, avg: '41.60', sr: '149.64', wkts: 0, econ: '-' } },
  { id: 'p18', name: 'Sai Sudharsan', country: 'India', overseas: false, role: 'Batter', set: 'Batters', basePrice: 1.0, rating: 86, style: 'Left-hand Bat', stats: { mat: 12, runs: 527, avg: '47.91', sr: '141.29', wkts: 0, econ: '-' } },
  { id: 'p19', name: 'Rajat Patidar', country: 'India', overseas: false, role: 'Batter', set: 'Batters', basePrice: 1.0, rating: 85, style: 'Right-hand Bat', stats: { mat: 15, runs: 395, avg: '30.38', sr: '177.13', wkts: 0, econ: '-' } },
  { id: 'p20', name: 'Jake Fraser-McGurk', country: 'Australia', overseas: true, role: 'Batter', set: 'Batters', basePrice: 1.5, rating: 85, style: 'Right-hand Bat', stats: { mat: 9, runs: 330, avg: '36.67', sr: '234.04', wkts: 0, econ: '-' } },

  // SET 3: ALL-ROUNDERS (10)
  { id: 'p21', name: 'Andre Russell', country: 'West Indies', overseas: true, role: 'All-Rounder', set: 'All-Rounders', basePrice: 2.0, rating: 92, style: 'Right-hand Bat / Fast', stats: { mat: 14, runs: 222, avg: '31.71', sr: '185.00', wkts: 19, econ: '10.05' } },
  { id: 'p22', name: 'Sunil Narine', country: 'West Indies', overseas: true, role: 'All-Rounder', set: 'All-Rounders', basePrice: 2.0, rating: 92, style: 'Left-hand Bat / Offbreak', stats: { mat: 14, runs: 488, avg: '34.86', sr: '180.74', wkts: 17, econ: '6.69' } },
  { id: 'p23', name: 'Ravindra Jadeja', country: 'India', overseas: false, role: 'All-Rounder', set: 'All-Rounders', basePrice: 2.0, rating: 91, style: 'Left-hand Bat / SLA', stats: { mat: 14, runs: 267, avg: '44.50', sr: '142.78', wkts: 8, econ: '7.85' } },
  { id: 'p24', name: 'Axar Patel', country: 'India', overseas: false, role: 'All-Rounder', set: 'All-Rounders', basePrice: 2.0, rating: 90, style: 'Left-hand Bat / SLA', stats: { mat: 14, runs: 235, avg: '29.38', sr: '131.28', wkts: 11, econ: '7.65' } },
  { id: 'p25', name: 'Abhishek Sharma', country: 'India', overseas: false, role: 'All-Rounder', set: 'All-Rounders', basePrice: 1.5, rating: 89, style: 'Left-hand Bat / SLA', stats: { mat: 16, runs: 484, avg: '32.27', sr: '204.22', wkts: 2, econ: '7.57' } },
  { id: 'p26', name: 'Shivam Dube', country: 'India', overseas: false, role: 'All-Rounder', set: 'All-Rounders', basePrice: 1.5, rating: 87, style: 'Left-hand Bat / Med', stats: { mat: 14, runs: 396, avg: '36.00', sr: '162.30', wkts: 1, econ: '14.00' } },
  { id: 'p27', name: 'Riyan Parag', country: 'India', overseas: false, role: 'All-Rounder', set: 'All-Rounders', basePrice: 1.5, rating: 86, style: 'Right-hand Bat / Spin', stats: { mat: 15, runs: 573, avg: '52.09', sr: '149.22', wkts: 0, econ: '-' } },
  { id: 'p28', name: 'Sam Curran', country: 'England', overseas: true, role: 'All-Rounder', set: 'All-Rounders', basePrice: 2.0, rating: 87, style: 'Left-hand Bat / Left-arm Med', stats: { mat: 13, runs: 270, avg: '27.00', sr: '123.29', wkts: 16, econ: '10.14' } },
  { id: 'p29', name: 'Nitish Kumar Reddy', country: 'India', overseas: false, role: 'All-Rounder', set: 'All-Rounders', basePrice: 1.0, rating: 85, style: 'Right-hand Bat / Med', stats: { mat: 13, runs: 303, avg: '33.67', sr: '142.92', wkts: 3, econ: '11.62' } },
  { id: 'p30', name: 'Liam Livingstone', country: 'England', overseas: true, role: 'All-Rounder', set: 'All-Rounders', basePrice: 2.0, rating: 87, style: 'Right-hand Bat / Spin', stats: { mat: 7, runs: 111, avg: '22.20', sr: '142.31', wkts: 3, econ: '8.73' } },

  // SET 4: WICKETKEEPERS (10)
  { id: 'p31', name: 'KL Rahul', country: 'India', overseas: false, role: 'Wicketkeeper', set: 'Wicketkeepers', basePrice: 2.0, rating: 90, style: 'Right-hand Bat / WK', stats: { mat: 14, runs: 520, avg: '37.14', sr: '136.13', wkts: 0, econ: '-' } },
  { id: 'p32', name: 'Sanju Samson', country: 'India', overseas: false, role: 'Wicketkeeper', set: 'Wicketkeepers', basePrice: 2.0, rating: 90, style: 'Right-hand Bat / WK', stats: { mat: 15, runs: 531, avg: '48.27', sr: '153.47', wkts: 0, econ: '-' } },
  { id: 'p33', name: 'Heinrich Klaasen', country: 'South Africa', overseas: true, role: 'Wicketkeeper', set: 'Wicketkeepers', basePrice: 2.0, rating: 93, style: 'Right-hand Bat / WK', stats: { mat: 16, runs: 479, avg: '39.92', sr: '171.07', wkts: 0, econ: '-' } },
  { id: 'p34', name: 'Nicholas Pooran', country: 'West Indies', overseas: true, role: 'Wicketkeeper', set: 'Wicketkeepers', basePrice: 2.0, rating: 91, style: 'Left-hand Bat / WK', stats: { mat: 14, runs: 499, avg: '62.38', sr: '178.21', wkts: 0, econ: '-' } },
  { id: 'p35', name: 'Ishan Kishan', country: 'India', overseas: false, role: 'Wicketkeeper', set: 'Wicketkeepers', basePrice: 1.5, rating: 87, style: 'Left-hand Bat / WK', stats: { mat: 14, runs: 320, avg: '22.86', sr: '148.84', wkts: 0, econ: '-' } },
  { id: 'p36', name: 'Phil Salt', country: 'England', overseas: true, role: 'Wicketkeeper', set: 'Wicketkeepers', basePrice: 2.0, rating: 88, style: 'Right-hand Bat / WK', stats: { mat: 12, runs: 435, avg: '39.55', sr: '182.01', wkts: 0, econ: '-' } },
  { id: 'p37', name: 'Quinton de Kock', country: 'South Africa', overseas: true, role: 'Wicketkeeper', set: 'Wicketkeepers', basePrice: 2.0, rating: 87, style: 'Left-hand Bat / WK', stats: { mat: 11, runs: 250, avg: '22.73', sr: '134.41', wkts: 0, econ: '-' } },
  { id: 'p38', name: 'Dhruv Jurel', country: 'India', overseas: false, role: 'Wicketkeeper', set: 'Wicketkeepers', basePrice: 1.0, rating: 84, style: 'Right-hand Bat / WK', stats: { mat: 14, runs: 195, avg: '24.38', sr: '138.30', wkts: 0, econ: '-' } },
  { id: 'p39', name: 'Jitesh Sharma', country: 'India', overseas: false, role: 'Wicketkeeper', set: 'Wicketkeepers', basePrice: 1.0, rating: 82, style: 'Right-hand Bat / WK', stats: { mat: 14, runs: 187, avg: '17.00', sr: '131.69', wkts: 0, econ: '-' } },
  { id: 'p40', name: 'Prabhsimran Singh', country: 'India', overseas: false, role: 'Wicketkeeper', set: 'Wicketkeepers', basePrice: 0.75, rating: 81, style: 'Right-hand Bat / WK', stats: { mat: 14, runs: 334, avg: '23.86', sr: '156.81', wkts: 0, econ: '-' } },

  // SET 5: BOWLERS (10)
  { id: 'p41', name: 'Arshdeep Singh', country: 'India', overseas: false, role: 'Bowler', set: 'Bowlers', basePrice: 2.0, rating: 90, style: 'Left-arm Fast', stats: { mat: 14, runs: 0, avg: '26.58', sr: '15.8', wkts: 19, econ: '10.03' } },
  { id: 'p42', name: 'Mitchell Starc', country: 'Australia', overseas: true, role: 'Bowler', set: 'Bowlers', basePrice: 2.0, rating: 91, style: 'Left-arm Fast', stats: { mat: 14, runs: 0, avg: '26.12', sr: '14.7', wkts: 17, econ: '10.61' } },
  { id: 'p43', name: 'Kuldeep Yadav', country: 'India', overseas: false, role: 'Bowler', set: 'Bowlers', basePrice: 2.0, rating: 91, style: 'Left-arm Wrist Spin', stats: { mat: 11, runs: 0, avg: '23.25', sr: '16.1', wkts: 16, econ: '8.65' } },
  { id: 'p44', name: 'Yuzvendra Chahal', country: 'India', overseas: false, role: 'Bowler', set: 'Bowlers', basePrice: 2.0, rating: 89, style: 'Right-arm Legbreak', stats: { mat: 15, runs: 0, avg: '30.33', sr: '19.3', wkts: 18, econ: '9.41' } },
  { id: 'p45', name: 'Trent Boult', country: 'New Zealand', overseas: true, role: 'Bowler', set: 'Bowlers', basePrice: 2.0, rating: 90, style: 'Left-arm Fast', stats: { mat: 16, runs: 0, avg: '27.69', sr: '20.0', wkts: 16, econ: '8.31' } },
  { id: 'p46', name: 'Matheesha Pathirana', country: 'Sri Lanka', overseas: true, role: 'Bowler', set: 'Bowlers', basePrice: 1.5, rating: 88, style: 'Right-arm Fast', stats: { mat: 6, runs: 0, avg: '13.00', sr: '10.1', wkts: 13, econ: '7.68' } },
  { id: 'p47', name: 'Varun Chakaravarthy', country: 'India', overseas: false, role: 'Bowler', set: 'Bowlers', basePrice: 1.5, rating: 89, style: 'Right-arm Mystery Spin', stats: { mat: 14, runs: 0, avg: '19.14', sr: '14.2', wkts: 21, econ: '8.04' } },
  { id: 'p48', name: 'Mohammed Siraj', country: 'India', overseas: false, role: 'Bowler', set: 'Bowlers', basePrice: 2.0, rating: 88, style: 'Right-arm Fast', stats: { mat: 14, runs: 0, avg: '33.07', sr: '21.6', wkts: 15, econ: '9.18' } },
  { id: 'p49', name: 'Harshit Rana', country: 'India', overseas: false, role: 'Bowler', set: 'Bowlers', basePrice: 1.0, rating: 84, style: 'Right-arm Fast', stats: { mat: 13, runs: 0, avg: '20.16', sr: '13.3', wkts: 19, econ: '9.08' } },
  { id: 'p50', name: 'T Natarajan', country: 'India', overseas: false, role: 'Bowler', set: 'Bowlers', basePrice: 1.0, rating: 84, style: 'Left-arm Fast-Med', stats: { mat: 14, runs: 0, avg: '24.47', sr: '16.2', wkts: 19, econ: '9.06' } }
];

// Expand to 500 top IPL & international players (50 sets of 10 players each)
const EXTRA_NAMES = [
  'Faf du Plessis', 'David Miller', 'Shimron Hetmyer', 'Glenn Maxwell', 'Cameron Green',
  'Marcus Stoinis', 'Venkatesh Iyer', 'Washington Sundar', 'Krunal Pandya', 'Marco Jansen',
  'Mohammed Shami', 'Kagiso Rabada', 'Josh Hazlewood', 'Ravi Bishnoi', 'Mayank Yadav',
  'Bhuvneshwar Kumar', 'Noor Ahmad', 'Sandeep Sharma', 'Avesh Khan', 'Khaleel Ahmed',
  'Deepak Chahar', 'Jofra Archer', 'Angkrish Raghuvanshi', 'Shashank Singh', 'Ashutosh Sharma',
  'Devdutt Padikkal', 'Mayank Agarwal', 'Prithvi Shaw', 'Ajinkya Rahane', 'Manish Pandey',
  'Rahul Tripathi', 'Nitish Rana', 'Deepak Hooda', 'Vijay Shankar', 'Shahrukh Khan',
  'Abdul Samad', 'Rovman Powell', 'Sherfane Rutherford', 'Tim David', 'Will Jacks',
  'Harry Brook', 'Dewald Brevis', 'Tristan Stubbs', 'Aiden Markram', 'Mitchell Marsh',
  'Rachin Ravindra', 'Devon Conway', 'Finn Allen', 'Glenn Phillips', 'Daryl Mitchell',
  'Kane Williamson', 'Steve Smith', 'David Warner', 'Mitch Santner', 'Moeen Ali',
  'Sam Billings', 'Jonny Bairstow', 'Alex Carey', 'Josh Inglis', 'Matthew Wade',
  'Rahmanullah Gurbaz', 'Azmatullah Omarzai', 'Mohammad Nabi', 'Fazalhaq Farooqi', 'Naveen-ul-Haq',
  'Wanindu Hasaranga', 'Maheesh Theekshana', 'Dushmantha Chameera', 'Nuwan Thushara', 'Dilshan Madushanka',
  'Anrich Nortje', 'Lungi Ngidi', 'Gerald Coetzee', 'Nandre Burger', 'Kwena Maphaka',
  'Lockie Ferguson', 'Adam Milne', 'Matt Henry', 'Spencer Johnson', 'Nathan Ellis',
  'Xavier Bartlett', 'Jason Behrendorff', 'Riley Meredith', 'Sean Abbott', 'Jhye Richardson',
  'Reece Topley', 'Mark Wood', 'Chris Woakes', 'Gus Atkinson', 'Brydon Carse',
  'Alzarri Joseph', 'Shamar Joseph', 'Romario Shepherd', 'Jason Holder', 'Odean Smith',
  'Shardul Thakur', 'Umesh Yadav', 'Ishant Sharma', 'Mukesh Kumar', 'Prasidh Krishna',
  'Navdeep Saini', 'Chetan Sakariya', 'Kartik Tyagi', 'Umran Malik', 'Yash Dayal',
  'Akash Deep', 'Vaibhav Arora', 'Rasikh Salam', 'Yash Thakur', 'Mohsin Khan',
  'Shivam Mavi', 'Kamlesh Nagarkoti', 'Simarjeet Singh', 'Tushar Deshpande', 'Mukesh Choudhary',
  'Harshal Patel', 'Rahul Chahar', 'R Sai Kishore', 'Suyash Sharma', 'Manav Suthar',
  'Shreyas Gopal', 'Karn Sharma', 'Piyush Chawla', 'Amit Mishra', 'Shahbaz Ahmed',
  'Harpreet Brar', 'Rahul Tewatia', 'Anukul Roy', 'Lalit Yadav', 'Ayush Badoni',
  'Nehal Wadhera', 'Naman Dhir', 'Sameer Rizvi', 'Abhinav Manohar', 'Sarfaraz Khan',
  'Musheer Khan', 'Riyan Deshmukh', 'Kumar Kushagra', 'Anuj Rawat', 'KS Bharat',
  'Wriddhiman Saha', 'Dinesh Karthik', 'Narayan Jagadeesan', 'Urvil Patel', 'Vishnu Vinod'
];

const ROLES_CYCLE = ['Batter', 'Bowler', 'All-Rounder', 'Wicketkeeper'];
const COUNTRIES_OS = ['Australia', 'England', 'South Africa', 'West Indies', 'New Zealand', 'Afghanistan', 'Sri Lanka'];
const BASE_PRICES = [0.3, 0.5, 0.75, 1.0, 1.5, 2.0];

for (let i = 50; i < 500; i++) {
  const setNum = Math.floor(i / 10) + 1;
  const role = ROLES_CYCLE[i % ROLES_CYCLE.length];
  const baseName = EXTRA_NAMES[(i - 50) % EXTRA_NAMES.length];
  const suffix = i - 50 >= EXTRA_NAMES.length ? ` ${Math.floor((i - 50) / EXTRA_NAMES.length) + 1}` : '';
  const overseas = i % 3 === 0;
  const country = overseas ? COUNTRIES_OS[i % COUNTRIES_OS.length] : 'India';
  const basePrice = BASE_PRICES[i % BASE_PRICES.length];
  const rating = 72 + ((i * 7) % 18);
  const mat = 5 + (i % 11);
  const isBowler = role === 'Bowler';

  PLAYERS.push({
    id: `p${i + 1}`,
    name: `${baseName}${suffix}`,
    country,
    overseas,
    role,
    set: `Set ${setNum} (${role}s)`,
    basePrice,
    rating,
    style: isBowler ? 'Right-arm Fast-Med' : 'Right-hand Bat',
    stats: {
      mat,
      runs: isBowler ? 0 : 120 + ((i * 19) % 380),
      avg: isBowler ? (19 + (i % 14)).toFixed(2) : (22 + (i % 25)).toFixed(2),
      sr: isBowler ? (14 + (i % 8)).toFixed(1) : (128 + (i % 45)).toFixed(2),
      wkts: isBowler ? 6 + (i % 15) : (role === 'All-Rounder' ? 3 + (i % 8) : 0),
      econ: isBowler || role === 'All-Rounder' ? (7.2 + (i % 3)).toFixed(2) : '-'
    }
  });
}

module.exports = { IPL_TEAMS, PLAYERS };
