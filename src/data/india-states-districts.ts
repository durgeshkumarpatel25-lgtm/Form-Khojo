export interface StatePortalInfo {
  state: string;
  slug: string;
  officialPortalName: string;
  officialPortalUrl: string;
  districts: string[];
}

export const INDIA_STATE_DIRECTORY: StatePortalInfo[] = [
  {
    state: "Chhattisgarh",
    slug: "chhattisgarh",
    officialPortalName: "CG Vyapam & CGPSC (Raipur)",
    officialPortalUrl: "https://vyapamcg.cgstate.gov.in",
    districts: [
      "Balod", "Baloda Bazar", "Balrampur", "Bastar (Jagdalpur)", "Bemetara", "Bijapur",
      "Bilaspur", "Dantewada", "Dhamtari", "Durg", "Gariaband", "Gaurela-Pendra-Marwahi",
      "Janjgir-Champa", "Jashpur", "Kabirdham (Kawardha)", "Kanker", "Khairagarh-Chhuikhadan-Gandai",
      "Kondagaon", "Korba", "Korea (Baikunthpur)", "Mahasamund", "Manendragarh-Chirmiri-Bharatpur",
      "Mohla-Manpur-Ambagarh Chowki", "Mungeli", "Narayanpur", "Raigarh", "Raipur",
      "Rajnandgaon", "Sakti", "Sarangarh-Bilaigarh", "Sukma", "Surajpur", "Surguja (Ambikapur)",
    ],
  },
  {
    state: "Andhra Pradesh",
    slug: "andhra-pradesh",
    officialPortalName: "APPSC & AP State Portal",
    officialPortalUrl: "https://psc.ap.gov.in",
    districts: ["Visakhapatnam", "Vijayawada (NTR)", "Guntur", "Tirupati", "Kurnool", "Kakinada", "Nellore", "Anantapur"],
  },
  {
    state: "Arunachal Pradesh",
    slug: "arunachal-pradesh",
    officialPortalName: "APPSC Arunachal",
    officialPortalUrl: "https://appsc.gov.in",
    districts: ["Itanagar (Papum Pare)", "Tawang", "Pasighat (East Siang)", "Ziro", "Naharlagun"],
  },
  {
    state: "Assam",
    slug: "assam",
    officialPortalName: "APSC & SLRC Assam",
    officialPortalUrl: "https://apsc.nic.in",
    districts: ["Guwahati (Kamrup Metro)", "Dibrugarh", "Silchar (Cachar)", "Jorhat", "Tezpur", "Nagaon", "Tinsukia"],
  },
  {
    state: "Bihar",
    slug: "bihar",
    officialPortalName: "BPSC & BSSC Bihar",
    officialPortalUrl: "https://www.bpsc.bih.nic.in",
    districts: ["Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Darbhanga", "Purnia", "Begusarai", "Nalanda"],
  },
  {
    state: "Delhi",
    slug: "delhi",
    officialPortalName: "DSSSB & Delhi Govt Portal",
    officialPortalUrl: "https://dsssb.delhi.gov.in",
    districts: ["New Delhi", "Central Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi", "Dwarka"],
  },
  {
    state: "Goa",
    slug: "goa",
    officialPortalName: "Goa PSC & Employment Portal",
    officialPortalUrl: "https://gpsc.goa.gov.in",
    districts: ["North Goa (Panaji)", "South Goa (Margao)"],
  },
  {
    state: "Gujarat",
    slug: "gujarat",
    officialPortalName: "GPSC & OJAS Gujarat",
    officialPortalUrl: "https://ojas.gujarat.gov.in",
    districts: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar", "Bhavnagar", "Jamnagar", "Kutch"],
  },
  {
    state: "Haryana",
    slug: "haryana",
    officialPortalName: "HSSC & HPSC Haryana",
    officialPortalUrl: "https://hssc.gov.in",
    districts: ["Gurugram", "Faridabad", "Panipat", "Hisar", "Rohtak", "Karnal", "Ambala", "Panchkula"],
  },
  {
    state: "Himachal Pradesh",
    slug: "himachal-pradesh",
    officialPortalName: "HPPSC & HPRCA",
    officialPortalUrl: "https://hppsc.hp.gov.in",
    districts: ["Shimla", "Kangra (Dharamshala)", "Mandi", "Solan", "Kullu", "Hamirpur", "Una"],
  },
  {
    state: "Jharkhand",
    slug: "jharkhand",
    officialPortalName: "JSSC & JPSC Jharkhand",
    officialPortalUrl: "https://jssc.nic.in",
    districts: ["Ranchi", "Jamshedpur (East Singhbhum)", "Dhanbad", "Bokaro", "Hazaribagh", "Deoghar"],
  },
  {
    state: "Karnataka",
    slug: "karnataka",
    officialPortalName: "KPSC & KEA Karnataka",
    officialPortalUrl: "https://kpsc.kar.nic.in",
    districts: ["Bengaluru Urban", "Mysuru", "Mangaluru (Dakshina Kannada)", "Hubballi-Dharwad", "Belagavi", "Kalaburagi"],
  },
  {
    state: "Kerala",
    slug: "kerala",
    officialPortalName: "Kerala PSC (Thulasi)",
    officialPortalUrl: "https://www.keralapsc.gov.in",
    districts: ["Thiruvananthapuram", "Ernakulam (Kochi)", "Kozhikode", "Thrissur", "Kollam", "Kannur", "Kottayam"],
  },
  {
    state: "Madhya Pradesh",
    slug: "madhya-pradesh",
    officialPortalName: "MPESB & MPPSC",
    officialPortalUrl: "https://esb.mp.gov.in",
    districts: ["Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain", "Rewa", "Sagar", "Satna", "Bilaspur Border / Anuppur"],
  },
  {
    state: "Maharashtra",
    slug: "maharashtra",
    officialPortalName: "MPSC & MahaOnline",
    officialPortalUrl: "https://mpsc.gov.in",
    districts: ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane", "Chhatrapati Sambhajinagar", "Kolhapur", "Solapur"],
  },
  {
    state: "Manipur",
    slug: "manipur",
    officialPortalName: "MPSC Manipur",
    officialPortalUrl: "https://mpscmanipur.gov.in",
    districts: ["Imphal West", "Imphal East", "Thoubal", "Bishnupur", "Churachandpur"],
  },
  {
    state: "Meghalaya",
    slug: "meghalaya",
    officialPortalName: "MPSC Meghalaya",
    officialPortalUrl: "https://mpsc.nic.in",
    districts: ["East Khasi Hills (Shillong)", "West Garo Hills (Tura)", "Ri-Bhoi", "Jaintia Hills"],
  },
  {
    state: "Mizoram",
    slug: "mizoram",
    officialPortalName: "MPSC Mizoram",
    officialPortalUrl: "https://mpsc.mizoram.gov.in",
    districts: ["Aizawl", "Lunglei", "Champhai", "Kolasib"],
  },
  {
    state: "Nagaland",
    slug: "nagaland",
    officialPortalName: "NPSC & NSSB Nagaland",
    officialPortalUrl: "https://npsc.nagaland.gov.in",
    districts: ["Kohima", "Dimapur", "Mokokchung", "Tuensang"],
  },
  {
    state: "Odisha",
    slug: "odisha",
    officialPortalName: "OPSC & OSSC Odisha",
    officialPortalUrl: "https://www.ossc.gov.in",
    districts: ["Bhubaneswar (Khordha)", "Cuttack", "Rourkela (Sundargarh)", "Sambalpur", "Berhampur (Ganjam)", "Puri"],
  },
  {
    state: "Punjab",
    slug: "punjab",
    officialPortalName: "PSSSB & PPSC Punjab",
    officialPortalUrl: "https://sssb.punjab.gov.in",
    districts: ["Chandigarh / Mohali", "Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda"],
  },
  {
    state: "Rajasthan",
    slug: "rajasthan",
    officialPortalName: "RPSC & RSSB Rajasthan",
    officialPortalUrl: "https://rpsc.rajasthan.gov.in",
    districts: ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer", "Bikaner", "Alwar", "Sikar"],
  },
  {
    state: "Sikkim",
    slug: "sikkim",
    officialPortalName: "SPSC Sikkim",
    officialPortalUrl: "https://spsc.sikkim.gov.in",
    districts: ["Gangtok", "Namchi", "Gyalshing", "Mangan"],
  },
  {
    state: "Tamil Nadu",
    slug: "tamil-nadu",
    officialPortalName: "TNPSC Tamil Nadu",
    officialPortalUrl: "https://www.tnpsc.gov.in",
    districts: ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Vellore"],
  },
  {
    state: "Telangana",
    slug: "telangana",
    officialPortalName: "TGPSC Telangana",
    officialPortalUrl: "https://www.tspsc.gov.in",
    districts: ["Hyderabad", "Warangal", "Karimnagar", "Nizamabad", "Khammam", "Ranga Reddy"],
  },
  {
    state: "Tripura",
    slug: "tripura",
    officialPortalName: "TPSC Tripura",
    officialPortalUrl: "https://tpsc.tripura.gov.in",
    districts: ["Agartala (West Tripura)", "Dhalai", "Gomati", "North Tripura"],
  },
  {
    state: "Uttar Pradesh",
    slug: "uttar-pradesh",
    officialPortalName: "UPPSC & UPSSSC",
    officialPortalUrl: "https://upsssc.gov.in",
    districts: [
      "Lucknow", "Gautam Buddha Nagar (Noida)", "Ghaziabad", "Prayagraj", "Varanasi",
      "Kanpur Nagar", "Agra", "Meerut", "Gorakhpur", "Bareilly", "Jhansi", "Aligarh",
    ],
  },
  {
    state: "Uttarakhand",
    slug: "uttarakhand",
    officialPortalName: "UKPSC & UKSSSC",
    officialPortalUrl: "https://psc.uk.gov.in",
    districts: ["Dehradun", "Haridwar", "Nainital (Haldwani)", "Udham Singh Nagar", "Almora", "Tehri Garhwal"],
  },
  {
    state: "West Bengal",
    slug: "west-bengal",
    officialPortalName: "WBPSC & WBPRB",
    officialPortalUrl: "https://psc.wb.gov.in",
    districts: ["Kolkata", "Howrah", "North 24 Parganas", "South 24 Parganas", "Siliguri (Darjeeling)", "Durgapur (Paschim Bardhaman)"],
  },
  {
    state: "Andaman and Nicobar Islands",
    slug: "andaman-and-nicobar-islands",
    officialPortalName: "A&N Administration Portal",
    officialPortalUrl: "https://www.andaman.gov.in",
    districts: ["South Andaman (Sri Vijaya Puram)", "North and Middle Andaman", "Nicobar"],
  },
  {
    state: "Chandigarh",
    slug: "chandigarh",
    officialPortalName: "Chandigarh Administration",
    officialPortalUrl: "https://chandigarh.gov.in",
    districts: ["Chandigarh"],
  },
  {
    state: "Dadra and Nagar Haveli and Daman and Diu",
    slug: "dadra-and-nagar-haveli-and-daman-and-diu",
    officialPortalName: "DNH & DD Portal",
    officialPortalUrl: "https://ddd.gov.in",
    districts: ["Silvassa", "Daman", "Diu"],
  },
  {
    state: "Jammu and Kashmir",
    slug: "jammu-and-kashmir",
    officialPortalName: "JKSSB & JKPSC",
    officialPortalUrl: "https://jkssb.nic.in",
    districts: ["Srinagar", "Jammu", "Anantnag", "Baramulla", "Udhampur", "Kathua"],
  },
  {
    state: "Ladakh",
    slug: "ladakh",
    officialPortalName: "LAHD & Ladakh Recruitment",
    officialPortalUrl: "https://ladakh.gov.in",
    districts: ["Leh", "Kargil"],
  },
  {
    state: "Lakshadweep",
    slug: "lakshadweep",
    officialPortalName: "Lakshadweep Administration",
    officialPortalUrl: "https://lakshadweep.gov.in",
    districts: ["Kavaratti", "Agatti", "Minicoy"],
  },
  {
    state: "Puducherry",
    slug: "puducherry",
    officialPortalName: "Puducherry Recruitment Portal",
    officialPortalUrl: "https://recruitment.py.gov.in",
    districts: ["Puducherry", "Karaikal", "Mahe", "Yanam"],
  },
];

export function getDistrictsForState(stateName?: string): string[] {
  if (!stateName || stateName === "All" || stateName === "All India") return [];
  const found = INDIA_STATE_DIRECTORY.find(
    (s) => s.state.toLowerCase() === stateName.toLowerCase()
  );
  return found?.districts ?? [];
}

export function getStatePortalInfo(slugOrName: string): StatePortalInfo | undefined {
  const norm = slugOrName.toLowerCase().trim();
  return INDIA_STATE_DIRECTORY.find(
    (s) => s.slug === norm || s.state.toLowerCase() === norm
  );
}
