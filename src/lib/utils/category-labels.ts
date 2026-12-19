import type { OpportunityCategory } from "@/lib/types";

export interface CategoryActionLabels {
  primaryActionEn: string;
  primaryActionHi: string;
  secondaryNoticeEn: string;
  secondaryNoticeHi: string;
  cardStatusEn: string;
  cardStatusHi: string;
  cardButtonEn: string;
  cardButtonHi: string;
  stepsHeadingEn: string;
  stepsHeadingHi: string;
  documentsHeadingEn: string;
  documentsHeadingHi: string;
  isPostExamDownload: boolean;
}

export function getCategoryActionLabels(
  category: OpportunityCategory,
  isFreeApplication: boolean,
  currentStage: string
): CategoryActionLabels {
  switch (category) {
    case "admit-cards":
      return {
        primaryActionEn: "Download Admit Card",
        primaryActionHi: "एडमिट कार्ड डाउनलोड करें",
        secondaryNoticeEn: "Exam Instructions",
        secondaryNoticeHi: "परीक्षा निर्देश देखें",
        cardStatusEn: "Admit Card Released",
        cardStatusHi: "एडमिट कार्ड जारी",
        cardButtonEn: "Download →",
        cardButtonHi: "डाउनलोड करें →",
        stepsHeadingEn: "How to Download Admit Card",
        stepsHeadingHi: "एडमिट कार्ड डाउनलोड करने के चरण",
        documentsHeadingEn: "Documents to Carry to Exam Center",
        documentsHeadingHi: "परीक्षा केंद्र में ले जाने वाले दस्तावेज़",
        isPostExamDownload: true,
      };
    case "results":
      return {
        primaryActionEn: "Check Result / Merit List",
        primaryActionHi: "परिणाम / मेरिट सूची देखें",
        secondaryNoticeEn: "Official Result PDF",
        secondaryNoticeHi: "आधिकारिक परिणाम PDF",
        cardStatusEn: "Result Declared",
        cardStatusHi: "परिणाम घोषित",
        cardButtonEn: "Check Result →",
        cardButtonHi: "परिणाम देखें →",
        stepsHeadingEn: "How to Check Your Result",
        stepsHeadingHi: "परिणाम देखने के चरण",
        documentsHeadingEn: "Details Needed to Check Result",
        documentsHeadingHi: "परिणाम देखने के लिए आवश्यक जानकारी",
        isPostExamDownload: true,
      };
    case "answer-keys":
      return {
        primaryActionEn: "Download Answer Key",
        primaryActionHi: "उत्तर कुंजी डाउनलोड करें",
        secondaryNoticeEn: "Objection Portal / Notice",
        secondaryNoticeHi: "दावा-आपत्ति सूचना",
        cardStatusEn: "Answer Key Live",
        cardStatusHi: "उत्तर कुंजी उपलब्ध",
        cardButtonEn: "Download Key →",
        cardButtonHi: "कुंजी देखें →",
        stepsHeadingEn: "How to Download Answer Key & Raise Objection",
        stepsHeadingHi: "उत्तर कुंजी एवं आपत्ति दर्ज करने के चरण",
        documentsHeadingEn: "Details Needed for Objection",
        documentsHeadingHi: "आपत्ति के लिए आवश्यक विवरण",
        isPostExamDownload: true,
      };
    case "schemes":
      return {
        primaryActionEn: "Apply / Check Scheme Status",
        primaryActionHi: "योजना आवेदन / स्टेटस देखें",
        secondaryNoticeEn: "Official Scheme Portal",
        secondaryNoticeHi: "आधिकारिक योजना पोर्टल",
        cardStatusEn: isFreeApplication ? "Free Govt Scheme" : currentStage,
        cardStatusHi: isFreeApplication ? "निःशुल्क सरकारी योजना" : currentStage,
        cardButtonEn: "View Scheme →",
        cardButtonHi: "योजना देखें →",
        stepsHeadingEn: "Step-by-Step Scheme Application",
        stepsHeadingHi: "योजना आवेदन करने के चरण",
        documentsHeadingEn: "Required Documents",
        documentsHeadingHi: "आवश्यक दस्तावेज़",
        isPostExamDownload: false,
      };
    case "scholarships":
      return {
        primaryActionEn: "Apply for Scholarship",
        primaryActionHi: "छात्रवृत्ति आवेदन करें",
        secondaryNoticeEn: "Official Scholarship Portal",
        secondaryNoticeHi: "आधिकारिक छात्रवृत्ति पोर्टल",
        cardStatusEn: isFreeApplication ? "Free Application" : currentStage,
        cardStatusHi: isFreeApplication ? "निःशुल्क आवेदन" : currentStage,
        cardButtonEn: "View Details →",
        cardButtonHi: "विवरण देखें →",
        stepsHeadingEn: "Step-by-Step Scholarship Application",
        stepsHeadingHi: "छात्रवृत्ति आवेदन के चरण",
        documentsHeadingEn: "Required Documents",
        documentsHeadingHi: "आवश्यक दस्तावेज़",
        isPostExamDownload: false,
      };
    case "admissions":
      return {
        primaryActionEn: "Apply / Counseling Portal",
        primaryActionHi: "प्रवेश आवेदन / काउंसलिंग",
        secondaryNoticeEn: "Information Bulletin",
        secondaryNoticeHi: "प्रवेश विवरणिका देखें",
        cardStatusEn: currentStage,
        cardStatusHi: currentStage,
        cardButtonEn: "View Admission →",
        cardButtonHi: "प्रवेश देखें →",
        stepsHeadingEn: "Admission & Counseling Steps",
        stepsHeadingHi: "प्रवेश व काउंसलिंग के चरण",
        documentsHeadingEn: "Required Documents",
        documentsHeadingHi: "आवश्यक दस्तावेज़",
        isPostExamDownload: false,
      };
    default:
      return {
        primaryActionEn: "Apply Now",
        primaryActionHi: "अभी आवेदन करें",
        secondaryNoticeEn: "Official Notification",
        secondaryNoticeHi: "आधिकारिक अधिसूचना",
        cardStatusEn: isFreeApplication ? "Free Form" : currentStage,
        cardStatusHi: isFreeApplication ? "निःशुल्क आवेदन" : currentStage,
        cardButtonEn: "View Details →",
        cardButtonHi: "विवरण देखें →",
        stepsHeadingEn: "Step-by-Step Application Instructions",
        stepsHeadingHi: "आवेदन करने के चरण",
        documentsHeadingEn: "Required Documents",
        documentsHeadingHi: "आवश्यक दस्तावेज़",
        isPostExamDownload: false,
      };
  }
}
