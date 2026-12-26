// Structured Indian State -> City -> Areas/Localities mapping (all 28 states + Delhi UT)
export const INDIA_LOCATIONS = {
  'Andhra Pradesh': {
    Visakhapatnam: ['MVP Colony', 'Madhurawada', 'Gajuwaka', 'Rushikonda', 'Seethammadhara'],
    Vijayawada: ['Benz Circle', 'Gurunanak Colony', 'Auto Nagar', 'Moghalrajpuram', 'Patamata'],
    Tirupati: ['Alipiri', 'Balaji Colony', 'Korlagunta', 'MR Palli'],
    Guntur: ['Brodipet', 'Arundelpet', 'Lakshmipuram', 'Pattabhipuram'],
  },
  'Arunachal Pradesh': {
    Itanagar: ['Naharlagun', 'Ganga Market', 'Chimpu', 'Zero Point'],
    Tawang: ['Old Market', 'New Town'],
  },
  Assam: {
    Guwahati: ['GS Road', 'Beltola', 'Dispur', 'Zoo Road', 'Six Mile', 'Maligaon'],
    Silchar: ['Hospital Road', 'Ambikapatty', 'Tarapur'],
    Dibrugarh: ['Chowkidinghee', 'Graham Bazar', 'Mancotta Road'],
  },
  Bihar: {
    Patna: ['Boring Road', 'Kankarbagh', 'Bailey Road', 'Rajendra Nagar', 'Danapur', 'Patliputra'],
    Gaya: ['Civil Lines', 'AP Colony', 'Station Road', 'Bodh Gaya'],
    Muzaffarpur: ['Mithanpura', 'Motijheel', 'Aghoria Bazar', 'Kalyani'],
    Bhagalpur: ['Tilkamanjhi', 'Adampur', 'Barari'],
  },
  Chhattisgarh: {
    Raipur: ['Shankar Nagar', 'Pandri', 'Telibandha', 'Naya Raipur', 'GE Road'],
    Bilaspur: ['Vyapar Vihar', 'Link Road', 'Sarkanda', 'Civil Lines'],
    Bhilai: ['Supela', 'Nehru Nagar', 'Smriti Nagar', 'Civic Centre'],
  },
  Delhi: {
    'New Delhi': ['Saket', 'Hauz Khas', 'Mukherjee Nagar', 'Kamla Nagar', 'Laxmi Nagar', 'Rohini', 'Dwarka', 'Malviya Nagar', 'Lajpat Nagar'],
  },
  Goa: {
    Panaji: ['Miramar', 'Dona Paula', 'Fontainhas', 'Campal'],
    Margao: ['Fatorda', 'Comba', 'Borda', 'Pajifond'],
    Vasco: ['Chicalim', 'Bogmalo', 'Sada'],
  },
  Gujarat: {
    Ahmedabad: ['Navrangpura', 'SG Highway', 'Prahlad Nagar', 'Bopal', 'Vastrapur', 'Maninagar'],
    Surat: ['Vesu', 'Adajan', 'City Light', 'Piplod', 'Varachha'],
    Vadodara: ['Alkapuri', 'Fatehgunj', 'Gotri', 'Akota', 'Waghodia Road'],
    Rajkot: ['Kalawad Road', 'University Road', 'Yagnik Road', 'Raiya Road'],
  },
  Haryana: {
    Gurugram: ['DLF Phase 3', 'Sector 45', 'Sector 48', 'Sector 54', 'Sector 21', 'Cyber City', 'Sohna Road'],
    Faridabad: ['Sector 15', 'Sector 21C', 'NIT', 'Greater Faridabad'],
    Rohtak: ['Model Town', 'Sector 1', 'DLF Colony', 'Civil Road'],
    Hisar: ['Model Town', 'PLA Area', 'Sector 14'],
  },
  'Himachal Pradesh': {
    Shimla: ['Mall Road', 'Sanjauli', 'Chotta Shimla', 'Kasumpti'],
    Dharamshala: ['McLeod Ganj', 'Kotwali Bazar', 'Dari'],
    Solan: ['Mall Road', 'Chambaghat', 'Saproon'],
  },
  Jharkhand: {
    Ranchi: ['Lalpur', 'Kanke Road', 'Harmu', 'Doranda', 'Morabadi', 'Bariatu'],
    Jamshedpur: ['Bistupur', 'Sakchi', 'Kadma', 'Sonari', 'Mango'],
    Dhanbad: ['Bank More', 'Saraidhela', 'Hirapur'],
  },
  Karnataka: {
    Bengaluru: ['Koramangala 4th Block', 'HSR Layout Sector 2', 'HSR Layout', 'BTM Layout 2nd Stage', 'BTM Layout', 'Bellandur', 'Indiranagar 100ft Rd', 'Whitefield', 'Electronic City', 'Marathahalli'],
    Mysuru: ['Vijayanagar', 'Gokulam', 'Saraswathipuram', 'Jayalakshmipuram'],
    Mangaluru: ['Kadri', 'Bejai', 'Kankanady', 'Surathkal'],
    Hubballi: ['Vidyanagar', 'Gokul Road', 'Deshpande Nagar'],
  },
  Kerala: {
    Kochi: ['Kakkanad', 'Infopark', 'Edappally', 'Kaloor', 'Panampilly Nagar'],
    Thiruvananthapuram: ['Technopark', 'Kazhakootam', 'Pattom', 'Vazhuthacaud'],
    Kozhikode: ['Hilite City', 'Mavoor Road', 'Nadakkavu', 'Palayam'],
  },
  'Madhya Pradesh': {
    Indore: ['Vijay Nagar', 'Bhawarkua', 'Old Palasia', 'LIG Colony', 'Super Corridor', 'AB Road'],
    Bhopal: ['MP Nagar', 'Arera Colony', 'Kolar Road', 'Habibganj', 'Shahpura'],
    Gwalior: ['City Centre', 'Lashkar', 'Thatipur'],
    Jabalpur: ['Wright Town', 'Napier Town', 'Vijay Nagar'],
  },
  Maharashtra: {
    Pune: ['Hinjewadi Phase 1', 'Wakad', 'Viman Nagar', 'Baner', 'Kothrud', 'Kharadi', 'Hadapsar', 'Aundh'],
    Mumbai: ['Andheri West', 'Powai', 'Bandra East', 'Thane West', 'Goregaon East', 'Malad West', 'Dadar'],
    Nagpur: ['Dharampeth', 'Sitabuldi', 'Manish Nagar', 'Wardha Road'],
    Nashik: ['College Road', 'Gangapur Road', 'Indira Nagar', 'Panchavati'],
  },
  Manipur: {
    Imphal: ['Thangal Bazar', 'Porompat', 'Singjamei', 'Lamphelpat'],
  },
  Meghalaya: {
    Shillong: ['Police Bazar', 'Laitumkhrah', 'Rynjah', 'Mawlai'],
  },
  Mizoram: {
    Aizawl: ['Zarkawt', 'Bawngkawn', 'Chanmari', 'Khatla'],
  },
  Nagaland: {
    Kohima: ['PR Hill', 'High School Colony', 'Midland'],
    Dimapur: ['Nagarjan', 'Duncan Basti', 'Half Nagarjan'],
  },
  Odisha: {
    Bhubaneswar: ['Patia', 'Jaydev Vihar', 'Saheed Nagar', 'Khandagiri', 'Rasulgarh'],
    Cuttack: ['CDA Sector 6', 'Badambadi', 'College Square'],
    Rourkela: ['Civil Township', 'Chhend Colony', 'Uditnagar'],
  },
  Punjab: {
    Ludhiana: ['Model Town', 'Sarabha Nagar', 'BRS Nagar', 'Civil Lines'],
    Amritsar: ['Ranjit Avenue', 'Lawrence Road', 'Hall Bazar'],
    Mohali: ['Phase 7', 'Phase 3B2', 'Sector 67', 'Sector 70'],
    Jalandhar: ['Model Town', 'Urban Estate', 'Ladowali Road'],
  },
  Rajasthan: {
    Jaipur: ['Malviya Nagar', 'Mansarovar', 'Vaishali Nagar', 'C-Scheme', 'Sitapura', 'Raja Park'],
    Kota: ['Talwandi', 'Vigyan Nagar', 'Mahaveer Nagar', 'Indra Vihar'],
    Udaipur: ['Hiran Magri', 'Fatehpura', 'Sukhadia Circle'],
    Jodhpur: ['Sardarpura', 'Shastri Nagar', 'Ratanada'],
  },
  Sikkim: {
    Gangtok: ['MG Marg', 'Tadong', 'Deorali', 'Sichey'],
  },
  'Tamil Nadu': {
    Chennai: ['Sholinganallur', 'Velachery', 'Adyar', 'Guindy', 'Thoraipakkam', 'T Nagar', 'Anna Nagar', 'OMR'],
    Coimbatore: ['RS Puram', 'Gandhipuram', 'Peelamedu', 'Saravanampatti'],
    Madurai: ['Anna Nagar', 'KK Nagar', 'Bypass Road'],
    Tiruchirappalli: ['Thillai Nagar', 'Cantonment', 'Woraiyur'],
  },
  Telangana: {
    Hyderabad: ['Gachibowli', 'Madhapur', 'Kondapur', 'Ameerpet', 'HITEC City', 'Kukatpally', 'Banjara Hills', 'Begumpet'],
    Warangal: ['Hanamkonda', 'Kazipet', 'Subedari'],
    Secunderabad: ['Trimulgherry', 'Tarnaka', 'Marredpally'],
  },
  Tripura: {
    Agartala: ['Krishnanagar', 'Ramnagar', 'Banamalipur', 'Dhaleswar'],
  },
  'Uttar Pradesh': {
    Noida: ['Sector 62', 'Sector 18', 'Sector 125', 'Sector 63', 'Sector 50', 'Sector 15', 'Sector 137'],
    Lucknow: ['Gomti Nagar', 'Hazratganj', 'Indira Nagar', 'Aliganj', 'Vibhuti Khand'],
    Kanpur: ['Swaroop Nagar', 'Kakadeo', 'Civil Lines', 'Kidwai Nagar'],
    Ghaziabad: ['Indirapuram', 'Vaishali', 'Raj Nagar Extension', 'Kaushambi'],
    Prayagraj: ['Civil Lines', 'Katra', 'George Town'],
    Varanasi: ['Lanka', 'Sigra', 'Bhelupur'],
  },
  Uttarakhand: {
    Dehradun: ['Rajpur Road', 'Prem Nagar', 'Ballupur', 'Clement Town', 'Race Course'],
    Haridwar: ['Jwalapur', 'Shivalik Nagar', 'Ranipur More'],
    Haldwani: ['Mukhamani', 'Nainital Road', 'Kathgodam'],
  },
  'West Bengal': {
    Kolkata: ['Salt Lake Sector V', 'New Town', 'Park Street', 'Ballygunge', 'Jadavpur', 'Behala'],
    Siliguri: ['Sevoke Road', 'Hakim Para', 'Matigara'],
    Durgapur: ['City Centre', 'Benachity', 'Bidhannagar'],
  },
};

export const ALL_STATES = Object.keys(INDIA_LOCATIONS).sort((a, b) => a.localeCompare(b));

export const CITY_TO_STATE_LOOKUP = Object.entries(INDIA_LOCATIONS).reduce((acc, [state, cities]) => {
  Object.keys(cities).forEach((city) => {
    acc[city.toLowerCase()] = state;
  });
  return acc;
}, {
  delhi: 'Delhi',
  bangalore: 'Karnataka',
  gurgaon: 'Haryana',
});

export function getStateForProperty(property) {
  if (property?.state && property.state.trim()) return property.state.trim();
  const cityKey = (property?.city || '').trim().toLowerCase();
  if (CITY_TO_STATE_LOOKUP[cityKey]) return CITY_TO_STATE_LOOKUP[cityKey];
  return 'Other';
}

export function getCitiesForState(state, properties = []) {
  if (!state || state === 'All') return [];
  const citySet = new Set(Object.keys(INDIA_LOCATIONS[state] || {}));
  properties.forEach((p) => {
    if (getStateForProperty(p) === state && p.city) {
      citySet.add(p.city.trim());
    }
  });
  return Array.from(citySet).sort((a, b) => a.localeCompare(b));
}

export function getAreasForCity(state, city, properties = []) {
  if (!state || state === 'All' || !city || city === 'All') return [];
  const areaSet = new Set(INDIA_LOCATIONS[state]?.[city] || []);
  properties.forEach((p) => {
    if (
      getStateForProperty(p) === state &&
      (p.city || '').trim().toLowerCase() === city.toLowerCase() &&
      p.area
    ) {
      areaSet.add(p.area.trim());
    }
  });
  return Array.from(areaSet).sort((a, b) => a.localeCompare(b));
}
