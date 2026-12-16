import type { AuditTranslation } from "./types";

export const en: AuditTranslation = {
  languageName: "English",
  ui: {
    headerBadge: "FREE CLINIC AUDIT",
    languageLabel: "Language",
    chooseLanguageTitle: "Choose Your Preferred Language",
    chooseLanguageText:
      "Select the language in which you would like to complete your free clinic audit.",
    continue: "Continue",
    selectLanguageHint: "Please select a language to continue.",
    questionOf: "QUESTION {current} OF {total}",
    progressNote: "You're making progress – this takes approximately 2 minutes.",
    progressLabel: "Audit progress",
    selectAnswerHint: "Please select an answer to continue.",
    previous: "Previous",
    next: "Next",
    completeAudit: "Complete Audit",
    loading: "Loading your audit…",
  },
  questions: {
    "appointment-no-shows": {
      topic: "Appointment no-shows",
      prompt: "When a patient books an appointment but does not turn up, what usually happens?",
      options: {
        A: "Our staff contact the patient, understand the reason and try to reschedule.",
        B: "We sometimes contact them, but there is no consistent follow-up process.",
        C: "We generally wait for the patient to contact us again.",
        D: "We don't have a clear record of how many booked patients fail to return.",
      },
      gapLabel: "Appointment no-show tracking",
      insights: {
        A: "Your team contacts patients who miss an appointment and tries to reschedule. This helps patients stay connected to their care; noting the reasons for missed visits over time could help you spot patterns and reduce them further.",
        B: "Missed appointments are followed up some of the time, but not consistently. Patients who are not contacted may drift away from their care; one standard step for every missed appointment, such as a same-day call or message, could make follow-up dependable.",
        C: "Your clinic generally waits for patients to get back in touch after a missed appointment. Some of them may not return on their own; a short check-in with an offer to reschedule could help them continue their care.",
        D: "Your clinic does not currently have a clear record of how many booked patients fail to turn up. Without that record it is hard to know whether no-shows need attention; noting each missed appointment would be a practical first step.",
      },
    },
    "patient-follow-ups": {
      topic: "Patient follow-ups",
      prompt:
        "When a doctor recommends a follow-up visit, how does the clinic ensure the patient returns?",
      options: {
        A: "We record the recommended date and remind patients when their follow-up is due.",
        B: "The date is mentioned on the prescription, but reminders depend on the patient.",
        C: "We rely almost entirely on patients remembering to come back.",
        D: "We cannot easily identify which patients have missed their recommended follow-ups.",
      },
      gapLabel: "Patient follow-up visibility",
      insights: {
        A: "Your clinic records recommended follow-up dates and reminds patients when they are due. This supports continuity of care; reviewing how many reminded patients actually return could show where the process can be refined.",
        B: "Follow-up dates are written on the prescription, but returning depends on the patient remembering. Patients can easily lose track of dates; a reminder sent shortly before the due date could help more of them return on time.",
        C: "Your clinic largely relies on patients remembering their recommended follow-up visits. A structured reminder process could help patients stay on track with their care.",
        D: "Your clinic cannot easily identify which patients have missed a recommended follow-up. That makes it difficult to reach out to them; keeping a simple list of follow-up due dates would make missed visits visible.",
      },
    },
    "unconverted-enquiries": {
      topic: "Unconverted enquiries",
      prompt:
        "Someone enquires about an appointment or treatment but doesn't book immediately. What happens next?",
      options: {
        A: "We record the enquiry and follow up if the person doesn't confirm.",
        B: "We respond to the initial enquiry, but follow-up depends on staff availability.",
        C: "We generally wait for the person to contact us again.",
        D: "We don't maintain a record of enquiries that never become appointments.",
      },
      gapLabel: "Unconverted enquiry tracking",
      insights: {
        A: "Your clinic records enquiries and follows up when someone doesn't confirm. This gives interested people a second chance to book; reviewing which enquiries tend not to convert could help you improve your first response.",
        B: "Enquiries get an initial reply, but follow-up depends on whether staff have time. People who are still deciding may not hear from the clinic again; a short daily list of pending enquiries could make follow-up less dependent on a busy day.",
        C: "Your clinic may be missing opportunities to reconnect with people who enquire but don't immediately book an appointment. A simple enquiry follow-up process could help.",
        D: "Your clinic does not keep a record of enquiries that never become appointments. Without it, it is hard to tell how many interested people do not go on to book; logging each enquiry and its outcome would be a useful starting point.",
      },
    },
    "patient-information": {
      topic: "Patient information",
      prompt:
        "When an existing patient visits again, how easily can your staff access their previous visit information?",
      options: {
        A: "Patient history and relevant information are readily available in one organised system.",
        B: "Some information is digital, but staff still need to check registers or files.",
        C: "Staff often search through registers, paper files or old WhatsApp conversations.",
        D: "Retrieving previous patient information is frequently difficult or inconsistent.",
      },
      gapLabel: "Patient information accessibility",
      insights: {
        A: "Patient history is readily available to your staff in one organised system. This supports quicker, better-informed consultations; periodic checks that records are complete and up to date will help keep it reliable.",
        B: "Some patient information is digital, but staff still need to check registers or files. Looking in more than one place takes time at the front desk; gradually bringing records into a single organised system could simplify repeat visits.",
        C: "Your staff often search through registers, paper files or old WhatsApp conversations to find previous visit details. This can slow down repeat visits and risks details being overlooked; keeping each patient's history in one organised place could make it easier to find.",
        D: "Retrieving previous patient information is frequently difficult or inconsistent at your clinic. That can affect how smoothly repeat visits run; agreeing on one consistent way to record and store visit details would be a practical first step.",
      },
    },
    "reception-workload": {
      topic: "Reception workload",
      prompt:
        "How much of your reception team's working day goes into appointment calls, reminders and repetitive patient coordination?",
      options: {
        A: "Routine communication is organised or automated, leaving staff time for other responsibilities.",
        B: "Staff handle these tasks manually, but the workload is manageable.",
        C: "A significant part of the day goes into calls, messages and repeated coordination.",
        D: "We haven't assessed how much staff time these activities consume.",
      },
      gapLabel: "Reception workload assessment",
      insights: {
        A: "Routine patient communication at your clinic is organised or automated, leaving staff time for other responsibilities. Reviewing these routines occasionally will help them keep pace as patient volumes change.",
        B: "Your reception team handles calls, reminders and coordination manually, and the workload is currently manageable. As patient numbers grow this may become harder to sustain; identifying the most repetitive tasks now could show where simple templates or automation would help.",
        C: "Your reception team appears to spend considerable time on repetitive coordination. There may be opportunities to reduce manual work through better workflows or appropriate automation.",
        D: "Your clinic hasn't yet assessed how much staff time goes into calls, reminders and repeated coordination. Without that picture it is hard to know whether the workload needs attention; asking the team to note these tasks for a week would give a useful baseline.",
      },
    },
    "appointment-utilisation": {
      topic: "Appointment utilisation",
      prompt: "How does your clinic manage appointment availability, cancellations and vacant slots?",
      options: {
        A: "We maintain an organised appointment schedule and try to fill cancelled or vacant slots.",
        B: "We maintain a schedule, but vacant slots are not always actively recovered.",
        C: "Most scheduling is handled through calls, messages or registers, with limited tracking.",
        D: "We don't have a clear picture of appointment utilisation or missed booking opportunities.",
      },
      gapLabel: "Appointment utilisation tracking",
      insights: {
        A: "Your clinic keeps an organised schedule and tries to fill cancelled or vacant slots. This makes good use of consultation time; tracking how often vacated slots are refilled could help you fine-tune the approach.",
        B: "Your clinic maintains a schedule, but vacant slots are not always actively recovered. Unfilled slots are consultation time that other patients could have used; a short waiting list of patients happy to come in earlier could help fill them.",
        C: "Most scheduling at your clinic happens through calls, messages or registers, with limited tracking. That makes cancellations and free slots harder to see; a single shared appointment schedule could give a clearer view of availability.",
        D: "Your clinic doesn't yet have a clear picture of appointment utilisation or missed booking opportunities. Without it, it is difficult to judge whether scheduling could work better; recording cancellations and unfilled slots for a few weeks would make this visible.",
      },
    },
    "google-visibility": {
      topic: "Google visibility",
      prompt:
        "Imagine someone searches Google for your clinic's speciality in your local area. How likely are they to find useful, up-to-date information about your clinic?",
      options: {
        A: "Our Google profile is maintained with accurate services, timings, contact details and recent patient reviews.",
        B: "Our clinic is listed, but the information or reviews are not regularly updated.",
        C: "Our online listing has limited information, making it harder for new patients to assess the clinic.",
        D: "We haven't recently checked what a potential patient sees when searching for us.",
      },
      gapLabel: "Google visibility assessment",
      insights: {
        A: "Your Google profile is maintained with accurate services, timings, contact details and recent reviews. This helps people searching locally understand your clinic; a regular check will keep the information current.",
        B: "Your clinic is listed on Google, but the information or reviews are not regularly updated. Outdated details can leave prospective patients unsure; a brief monthly check of timings, services and contact details could keep the listing dependable.",
        C: "Your clinic's online information may not be sufficiently developed to help prospective patients assess your services. Adding complete service details, timings and contact information to your listing could make it more useful.",
        D: "Your clinic hasn't recently checked what a potential patient sees when searching for it. It is therefore unclear how the clinic currently appears online; searching for your speciality and area as a patient would is a simple way to find out.",
      },
    },
    "whatsapp-phone-enquiries": {
      topic: "WhatsApp and phone enquiries",
      prompt:
        "When a patient contacts your clinic through WhatsApp or phone during busy hours, what usually happens?",
      options: {
        A: "Enquiries are handled through an organised process, with timely responses and appointment confirmation.",
        B: "Staff respond when available, but delays can happen during busy periods.",
        C: "Calls or messages are sometimes missed, forgotten or answered much later.",
        D: "We don't have a reliable way to identify missed calls or unanswered enquiries.",
      },
      gapLabel: "Missed enquiry tracking",
      insights: {
        A: "Enquiries by WhatsApp and phone are handled through an organised process, with timely responses and appointment confirmation. This gives patients a dependable first contact; reviewing response times during your busiest hours could confirm the process holds up under pressure.",
        B: "Your staff respond to WhatsApp and phone enquiries when available, but delays can happen at busy times. Patients who wait may look elsewhere in the meantime; a quick acknowledgement message or a set call-back routine could cover peak hours.",
        C: "Calls or messages to your clinic are sometimes missed, forgotten or answered much later. Patients who don't get a timely reply may not try again; a simple routine for checking and returning missed calls and unanswered messages could help.",
        D: "Your clinic doesn't have a reliable way to identify missed calls or unanswered enquiries. That makes it hard to know how many patients are left waiting; a daily review of the call log and unread messages would make this visible.",
      },
    },
    "online-reviews": {
      topic: "Online reviews",
      prompt: "How does your clinic encourage satisfied patients to share their experience online?",
      options: {
        A: "We have a consistent process for inviting voluntary patient feedback and reviews.",
        B: "Staff occasionally request reviews, but there is no regular process.",
        C: "We depend on patients to leave reviews on their own.",
        D: "We rarely monitor or manage our online reviews.",
      },
      gapLabel: "Online review monitoring",
      insights: {
        A: "Your clinic has a consistent process for inviting voluntary patient feedback and reviews. Recent, genuine reviews help new patients feel informed; reading and acknowledging the feedback you receive keeps the process meaningful.",
        B: "Your staff occasionally ask for reviews, but there is no regular process. Reviews may therefore arrive unevenly; a simple, voluntary invitation offered to patients after their visit could make feedback more steady.",
        C: "Your clinic depends on patients to leave reviews on their own. Many satisfied patients don't think to share their experience unless invited; a polite, voluntary invitation after a visit could encourage more of them to do so.",
        D: "Your clinic rarely monitors or manages its online reviews. Patient feedback, including concerns, may therefore go unnoticed; checking your reviews at a regular interval would show what patients are saying.",
      },
    },
    "digital-patient-acquisition": {
      topic: "Digital patient acquisition",
      prompt: "How does your clinic currently attract patients beyond existing referrals and walk-ins?",
      options: {
        A: "We have a planned approach to online visibility and digital promotion, and review how it performs.",
        B: "We occasionally post on social media or promote the clinic, but without a consistent plan.",
        C: "Most new patients come through word-of-mouth, with little active digital promotion.",
        D: "We haven't identified which online channels could help bring new patients to the clinic.",
      },
      gapLabel: "Digital acquisition channel assessment",
      insights: {
        A: "Your clinic has a planned approach to online visibility and digital promotion, and reviews how it performs. Continuing to compare which activities bring enquiries will help you focus your effort where it works.",
        B: "Your clinic promotes itself or posts on social media occasionally, but without a consistent plan. Irregular activity makes it difficult to see what is working; a simple monthly plan with one or two channels could bring more consistency.",
        C: "Most of your new patients come through word-of-mouth, with little active digital promotion. Referrals are valuable, but people searching online may not come across the clinic; starting with one well-maintained online channel could widen how new patients find you.",
        D: "Your clinic hasn't yet identified which online channels could help bring in new patients. Without that, it is hard to decide where to put effort; asking new patients how they found the clinic is an easy way to start learning.",
      },
    },
  },
  results: {
    auditComplete: "AUDIT COMPLETE",
    title: "Your Chikitra Clinic Audit Results",
    intro:
      "Your responses have been analysed. Here's an overview of your clinic's patient management processes and digital growth readiness.",
    sections: {
      operational: "Patient Management & Operational Efficiency",
      digital: "Digital Presence & Growth Readiness",
    },
    interpretations: {
      operational: {
        strong: "Strongly established processes",
        good: "Generally organised, with opportunities to improve",
        fair: "Several processes may benefit from improvement",
        review: "Significant opportunities to review and strengthen processes",
      },
      digital: {
        strong: "Strongly established digital presence",
        good: "Generally well organised online, with opportunities to improve",
        fair: "Several opportunities to strengthen your digital presence",
        review: "Significant opportunities to review and strengthen your digital presence",
      },
    },
    descriptions: {
      operational: {
        strong:
          "Your answers suggest consistent processes for appointments, follow-ups and patient coordination.",
        good: "Your answers suggest sound day-to-day processes, with a few areas worth reviewing.",
        fair: "Your answers point to several patient management processes that could benefit from better systems.",
        review:
          "Your answers point to a number of patient management processes worth reviewing and strengthening.",
      },
      digital: {
        strong:
          "Your answers suggest your clinic is easy to find online and engages consistently with patients.",
        good: "Your answers suggest a reasonable online presence, with a few areas worth reviewing.",
        fair: "Your answers point to several opportunities to strengthen how patients find and reach your clinic.",
        review:
          "Your answers point to a number of opportunities to strengthen patient engagement and online visibility.",
      },
    },
    insufficientCoverage: "Insufficient assessment coverage",
    noScoreDescription:
      "None of your answers in this area could be scored, so no percentage is shown.",
    noScoreShown: "No score shown",
    disclaimer:
      "These are indicative self-assessment scores based only on your answers. They are not industry benchmarks, and the two scores are assessed separately.",
    preliminaryTitle: "Preliminary result – limited assessment coverage.",
    preliminaryText:
      "This score is based on only {assessed} of {total} questions, so treat it as an early indication.",
    noCoverageNote:
      "Your answers indicate these areas are not currently tracked, which says nothing about how well they are working. The tracking areas below are a good place to start.",
    statsPoints: "{obtained} / {max} points",
    statsAssessed: "{assessed} of {total} questions assessed",
    statsGapsOne: "{count} visibility gap",
    statsGapsOther: "{count} visibility gaps",
    trackingTitle: "Areas Where Better Tracking Could Help",
    trackingText:
      "Some areas of your clinic's operations or digital presence may not currently be measured consistently. Better visibility can help you identify where improvements may be useful.",
    trackingNote: "These areas were not scored and have not lowered either result.",
    insightsTitle: "What Your Answers Reveal",
    insightsIntro: "Observations based on the answer you chose for each question.",
    notScored: "Not scored",
    youAnswered: "you answered {option}",
    reviewAnswers: "Review my answers",
    continueToReport: "Continue to Your Audit Report",
    notFinishedTitle: "Your audit isn't finished yet",
    notFinishedText: "Answer all ten questions to see your clinic audit results.",
    goToQuestionnaire: "Go to the questionnaire",
    reportTitle: "Your personalised audit report",
    reportText:
      "The detailed report is the next step and is coming soon. Your results are saved for this visit.",
    backToResults: "Back to my results",
  },
};
