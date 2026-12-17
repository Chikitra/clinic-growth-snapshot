import { reportEn } from "./report/en";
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
    questionOf: "You're on question {current} of {total}",
    progressNote: "You're making progress – this takes approximately 2 minutes.",
    progressLabel: "Audit progress",
    selectAnswerHint: "Choose the option that best describes your clinic.",
    previous: "Previous",
    next: "Next",
    completeAudit: "See My Clinic Results",
    loading: "Loading your audit…",
  },
  questions: {
    "appointment-no-shows": {
      topic: "Appointment no-shows",
      prompt: "A patient books an appointment but doesn't show up. What usually happens next?",
      options: {
        A: "We call or message the patient, find out why and offer a new slot.",
        B: "We follow up when staff get time, so some patients slip through.",
        C: "We wait for the patient to get back in touch with us.",
        D: "We don't really know how many booked patients never come back.",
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
        "The doctor asks a patient to come back for a follow-up. How do you make sure it happens?",
      options: {
        A: "We note the date and remind the patient when the visit is due.",
        B: "The date is on the prescription. After that, it's up to the patient.",
        C: "We count on patients remembering to come back on their own.",
        D: "We can't easily tell which patients have missed their follow-up.",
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
        "Someone asks about an appointment or treatment but doesn't book right away. What happens next?",
      options: {
        A: "We note the enquiry and check back if they don't confirm.",
        B: "We answer the first enquiry. Checking back depends on how busy the staff are.",
        C: "We leave it to them to contact us again.",
        D: "We don't keep track of enquiries that never turn into appointments.",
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
        "A returning patient walks in. How quickly can your staff pull up their earlier visit details?",
      options: {
        A: "Straight away. The patient's history is all in one organised system.",
        B: "Some of it is on the computer, but staff still check registers or files.",
        C: "Staff usually dig through registers, paper files or old WhatsApp chats.",
        D: "It's hit or miss. Earlier details are often hard to find.",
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
        "How much of your reception team's day goes into appointment calls, reminders and repeat coordination with patients?",
      options: {
        A: "Very little. Routine messages are organised or automated, so staff have time for other work.",
        B: "Staff do it all by hand, but they manage.",
        C: "A big part of the day goes into calls, messages and chasing the same things.",
        D: "We've never really looked at how much time this takes.",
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
      prompt:
        "A patient cancels, or a slot stays empty. How does your clinic handle its appointment schedule?",
      options: {
        A: "We keep an organised schedule and try to fill cancelled or empty slots.",
        B: "We keep a schedule, but we don't always try to fill empty slots.",
        C: "Bookings mostly run on calls, messages or a register, with little tracking.",
        D: "We don't have a clear picture of how full our slots are or what bookings we miss.",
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
        "Someone nearby searches Google for your speciality. Will they find clear, up-to-date information about your clinic?",
      options: {
        A: "Yes. Our Google profile has the right services, timings, contact details and recent reviews.",
        B: "We're listed, but the details or reviews aren't updated regularly.",
        C: "Our listing says very little, so new patients can't judge much about the clinic.",
        D: "We haven't checked lately what a new patient sees when they search for us.",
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
        "It's a busy hour and a patient calls or sends a WhatsApp message. What usually happens?",
      options: {
        A: "We have a set way of handling it: a timely reply and a confirmed appointment.",
        B: "Staff reply when they're free, so busy hours can mean delays.",
        C: "Some calls or messages get missed, forgotten or answered much later.",
        D: "We have no reliable way of knowing which calls or messages went unanswered.",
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
      prompt:
        "A patient leaves happy with their visit. How does your clinic encourage them to share that online?",
      options: {
        A: "We regularly invite patients to leave feedback or a review, if they wish.",
        B: "Staff ask now and then, but there's no fixed routine.",
        C: "We leave it to patients to post a review on their own.",
        D: "We hardly ever look at our online reviews or respond to them.",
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
      prompt:
        "Apart from referrals and walk-ins, what does your clinic do to bring in new patients?",
      options: {
        A: "We follow a plan for online visibility and promotion, and check what's working.",
        B: "We post on social media or promote the clinic now and then, without a fixed plan.",
        C: "New patients mostly come by word of mouth. We do little online.",
        D: "We haven't worked out which online channels could bring us new patients.",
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
  details: {
    title: "One last step before your results",
    text: "Tell us a little about you so we can put your clinic's name on your report.",
    nameLabel: "Your name",
    phoneLabel: "Phone number",
    countryCodeLabel: "Country code",
    countryCodeError: "Enter a valid country code.",
    clinicLabel: "Clinic name",
    nameError: "Please enter your name.",
    phoneError: "Enter a valid number for your country code (10 digits for India).",
    phoneHint: "India: 10 digits. Enter the country code separately.",
    clinicError: "Please enter your clinic name.",
    saving: "Saving your details…",
    saveError: "We couldn't save your details. Please check your connection and try again.",
    note: "Your details are shared with Chikitra so the team can follow up on your audit.",
    back: "Back to questions",
  },
  results: {
    auditComplete: "AUDIT COMPLETE",
    title:
      "Your Personalised Clinic Audit Report",
    intro:
      "Based on your responses, we've identified areas where your clinic may already have good processes in place and where there could be opportunities to improve patient management, daily operations and digital growth.",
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
    trackingNote: "Answers indicating a tracking gap receive 0 points and count towards your scores. A tracking gap does not confirm poor performance.",
    insightsTitle: "What Your Answers Reveal",
    insightsIntro: "Observations based on the answer you chose for each question.",
    notScored: "0 points · Tracking gap",
    youAnswered: "you answered {option}",
    reviewAnswers:
      "Review My Answers",
    notFinishedTitle: "Your audit isn't finished yet",
    notFinishedText: "Answer all ten questions to see your clinic audit results.",
    goToQuestionnaire: "Go to the questionnaire",
  },
  report: reportEn,
};
