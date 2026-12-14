import { Language } from '@/types/studentstay';

export const LANGUAGE_LABELS: Record<Language, string> = {
  en: 'English',
  hi: 'हिन्दी',
  kn: 'ಕನ್ನಡ',
};

export const translations: Record<
  Language,
  {
    brandTagline: string;
    freeBadge: string;
    navDiscover: string;
    navCompare: string;
    navRoommates: string;
    navOwner: string;
    navAdmin: string;
    heroTitle: string;
    heroSubtitle: string;
    searchPlaceholder: string;
    selectCollege: string;
    allCities: string;
    maxBudget: string;
    genderLabel: string;
    sharingLabel: string;
    foodIncluded: string;
    mapView: string;
    listView: string;
    smartMatchTitle: string;
    trueCostTitle: string;
    refundableDeposit: string;
    monthlyTotal: string;
    compareNow: string;
    enquireNow: string;
    scheduleVisit: string;
    verifiedBadge: string;
    bedsLeft: string;
    noBedsLeft: string;
    updatedAgo: string;
  }
> = {
  en: {
    brandTagline: 'Find your stay. Focus on your future.',
    freeBadge: '100% Free for Students & PG Owners • Zero Commission',
    navDiscover: 'Discover PGs',
    navCompare: 'Compare',
    navRoommates: 'Roommates',
    navOwner: 'Owner Portal',
    navAdmin: 'Admin Trust',
    heroTitle: 'Verified PGs & Hostels Near Your College',
    heroSubtitle:
      'Compare true monthly costs, check live bed availability, and connect directly with verified owners across India.',
    searchPlaceholder: 'Search city, college, locality, or PIN code...',
    selectCollege: 'Select College / University',
    allCities: 'All Cities',
    maxBudget: 'Max Monthly Budget',
    genderLabel: 'Accommodation For',
    sharingLabel: 'Room Sharing',
    foodIncluded: 'Food / Meals Available',
    mapView: 'Map View',
    listView: 'List View',
    smartMatchTitle: 'SmartStay Match',
    trueCostTitle: 'True Monthly Cost Calculator',
    refundableDeposit: 'Refundable Security Deposit (One-time)',
    monthlyTotal: 'Total Recurring Monthly Cost',
    compareNow: 'Compare',
    enquireNow: 'Send Enquiry',
    scheduleVisit: 'Schedule Visit',
    verifiedBadge: 'Verified Property',
    bedsLeft: 'beds available',
    noBedsLeft: 'Full / Waitlist',
    updatedAgo: 'Updated',
  },
  hi: {
    brandTagline: 'अपना ठिकाना खोजें। अपने भविष्य पर ध्यान दें।',
    freeBadge: 'छात्रों और पीजी मालिकों के लिए 100% मुफ़्त • ज़ीरो कमीशन',
    navDiscover: 'पीजी खोजें',
    navCompare: 'तुलना करें',
    navRoommates: 'रूममेट्स',
    navOwner: 'मालिक पोर्टल',
    navAdmin: 'एडमिन ट्रस्ट',
    heroTitle: 'आपके कॉलेज के पास वेरिफाइड पीजी और हॉस्टल',
    heroSubtitle:
      'असली मासिक खर्च की तुलना करें, लाइव बेड उपलब्धता देखें और सीधे मालिकों से जुड़ें।',
    searchPlaceholder: 'शहर, कॉलेज, इलाका या पिन कोड खोजें...',
    selectCollege: 'कॉलेज / विश्वविद्यालय चुनें',
    allCities: 'सभी शहर',
    maxBudget: 'अधिकतम मासिक बजट',
    genderLabel: 'किसके लिए',
    sharingLabel: 'रूम शेयरिंग',
    foodIncluded: 'भोजन उपलब्ध',
    mapView: 'मैप व्यू',
    listView: 'लिस्ट व्यू',
    smartMatchTitle: 'स्मार्टस्टे मैच',
    trueCostTitle: 'सही मासिक खर्च कैलकुलेटर',
    refundableDeposit: 'रिफंडेबल सिक्योरिटी डिपॉजिट (एक बार)',
    monthlyTotal: 'कुल मासिक खर्च',
    compareNow: 'तुलना करें',
    enquireNow: 'पूछताछ भेजें',
    scheduleVisit: 'विज़िट शेड्यूल करें',
    verifiedBadge: 'वेरिफाइड प्रॉपर्टी',
    bedsLeft: 'बेड उपलब्ध',
    noBedsLeft: 'फुल / वेटलिस्ट',
    updatedAgo: 'अपडेट किया गया',
  },
  kn: {
    brandTagline: 'ನಿಮ್ಮ ವಸತಿ ಹುಡುಕಿ. ನಿಮ್ಮ ಭವಿಷ್ಯದತ್ತ ಗಮನ ಹರಿಸಿ.',
    freeBadge: 'ವಿದ್ಯಾರ್ಥಿಗಳು ಮತ್ತು ಪಿಜಿ ಮಾಲೀಕರಿಗೆ 100% ಉಚಿತ • ಶೂನ್ಯ ಕಮಿಷನ್',
    navDiscover: 'ಪಿಜಿ ಹುಡುಕಿ',
    navCompare: 'ಹೋಲಿಕೆ',
    navRoommates: 'ರೂಮ್‌ಮೇಟ್ಸ್',
    navOwner: 'ಮಾಲೀಕರ ಪೋರ್ಟಲ್',
    navAdmin: 'ಅಡ್ಮಿನ್ ಟ್ರಸ್ಟ್',
    heroTitle: 'ನಿಮ್ಮ ಕಾಲೇಜು ಹತ್ತಿರದ ಪರಿಶೀಲಿತ ಪಿಜಿ ಮತ್ತು ಹಾಸ್ಟೆಲ್‌ಗಳು',
    heroSubtitle:
      'ನಿಜವಾದ ಮಾಸಿಕ ವೆಚ್ಚವನ್ನು ಹೋಲಿಸಿ, ಲೈವ್ ಬೆಡ್ ಲಭ್ಯತೆಯನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಮಾಲೀಕರನ್ನು ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸಿ.',
    searchPlaceholder: 'ನಗರ, ಕಾಲೇಜು, ಪ್ರದೇಶ ಅಥವಾ ಪಿನ್ ಕೋಡ್ ಹುಡುಕಿ...',
    selectCollege: 'ಕಾಲೇಜು / ವಿಶ್ವವಿದ್ಯಾಲಯ ಆಯ್ಕೆಮಾಡಿ',
    allCities: 'ಎಲ್ಲಾ ನಗರಗಳು',
    maxBudget: 'ಗರಿಷ್ಠ ಮಾಸಿಕ ಬಜೆಟ್',
    genderLabel: 'ವಸತಿ ವಿಧ',
    sharingLabel: 'ರೂಮ್ ಹಂಚಿಕೆ',
    foodIncluded: 'ಊಟದ ಸೌಲಭ್ಯ',
    mapView: 'ನಕ್ಷೆ ನೋಟ',
    listView: 'ಪಟ್ಟಿ ನೋಟ',
    smartMatchTitle: 'ಸ್ಮಾರ್ಟ್‌ಸ್ಟೇ ಮ್ಯಾಚ್',
    trueCostTitle: 'ನಿಜವಾದ ಮಾಸಿಕ ವೆಚ್ಚ ಕ್ಯಾಲ್ಕುಲೇಟರ್',
    refundableDeposit: 'ಮರುಪಾವತಿಸುವ ಭದ್ರತಾ ಠೇವಣಿ (ಒಂದು ಬಾರಿ)',
    monthlyTotal: 'ಒಟ್ಟು ಮಾಸಿಕ ವೆಚ್ಚ',
    compareNow: 'ಹೋಲಿಸಿ',
    enquireNow: 'ವಿಚಾರಣೆ ಕಳುಹಿಸಿ',
    scheduleVisit: 'ಭೇಟಿ ನಿಗದಿಪಡಿಸಿ',
    verifiedBadge: 'ಪರಿಶೀಲಿತ ಆಸ್ತಿ',
    bedsLeft: 'ಬೆಡ್‌ಗಳು ಲಭ್ಯ',
    noBedsLeft: 'ಭರ್ತಿ / ವೇಟ್‌ಲಿಸ್ಟ್',
    updatedAgo: 'ನವೀಕರಿಸಲಾಗಿದೆ',
  },
};
