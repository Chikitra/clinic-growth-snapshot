import type { OptionId } from "./clinic-audit";

/**
 * Per-question results content: the label used when the answer is a
 * visibility gap (D) and one observation per answer option.
 * Keyed by the question ids in AUDIT_QUESTIONS.
 */
export interface QuestionInsightContent {
  gapLabel: string;
  insights: Readonly<Record<OptionId, string>>;
}

export const QUESTION_INSIGHTS: Readonly<Record<string, QuestionInsightContent>> = {
  "appointment-no-shows": {
    gapLabel: "Appointment no-show tracking",
    insights: {
      A: "Your team contacts patients who miss an appointment and tries to reschedule. This helps patients stay connected to their care; noting the reasons for missed visits over time could help you spot patterns and reduce them further.",
      B: "Missed appointments are followed up some of the time, but not consistently. Patients who are not contacted may drift away from their care; one standard step for every missed appointment, such as a same-day call or message, could make follow-up dependable.",
      C: "Your clinic generally waits for patients to get back in touch after a missed appointment. Some of them may not return on their own; a short check-in with an offer to reschedule could help them continue their care.",
      D: "Your clinic does not currently have a clear record of how many booked patients fail to turn up. Without that record it is hard to know whether no-shows need attention; noting each missed appointment would be a practical first step.",
    },
  },
  "patient-follow-ups": {
    gapLabel: "Patient follow-up visibility",
    insights: {
      A: "Your clinic records recommended follow-up dates and reminds patients when they are due. This supports continuity of care; reviewing how many reminded patients actually return could show where the process can be refined.",
      B: "Follow-up dates are written on the prescription, but returning depends on the patient remembering. Patients can easily lose track of dates; a reminder sent shortly before the due date could help more of them return on time.",
      C: "Your clinic largely relies on patients remembering their recommended follow-up visits. A structured reminder process could help patients stay on track with their care.",
      D: "Your clinic cannot easily identify which patients have missed a recommended follow-up. That makes it difficult to reach out to them; keeping a simple list of follow-up due dates would make missed visits visible.",
    },
  },
  "unconverted-enquiries": {
    gapLabel: "Unconverted enquiry tracking",
    insights: {
      A: "Your clinic records enquiries and follows up when someone doesn't confirm. This gives interested people a second chance to book; reviewing which enquiries tend not to convert could help you improve your first response.",
      B: "Enquiries get an initial reply, but follow-up depends on whether staff have time. People who are still deciding may not hear from the clinic again; a short daily list of pending enquiries could make follow-up less dependent on a busy day.",
      C: "Your clinic may be missing opportunities to reconnect with people who enquire but don't immediately book an appointment. A simple enquiry follow-up process could help.",
      D: "Your clinic does not keep a record of enquiries that never become appointments. Without it, it is hard to tell how many interested people do not go on to book; logging each enquiry and its outcome would be a useful starting point.",
    },
  },
  "patient-information": {
    gapLabel: "Patient information accessibility",
    insights: {
      A: "Patient history is readily available to your staff in one organised system. This supports quicker, better-informed consultations; periodic checks that records are complete and up to date will help keep it reliable.",
      B: "Some patient information is digital, but staff still need to check registers or files. Looking in more than one place takes time at the front desk; gradually bringing records into a single organised system could simplify repeat visits.",
      C: "Your staff often search through registers, paper files or old WhatsApp conversations to find previous visit details. This can slow down repeat visits and risks details being overlooked; keeping each patient's history in one organised place could make it easier to find.",
      D: "Retrieving previous patient information is frequently difficult or inconsistent at your clinic. That can affect how smoothly repeat visits run; agreeing on one consistent way to record and store visit details would be a practical first step.",
    },
  },
  "reception-workload": {
    gapLabel: "Reception workload assessment",
    insights: {
      A: "Routine patient communication at your clinic is organised or automated, leaving staff time for other responsibilities. Reviewing these routines occasionally will help them keep pace as patient volumes change.",
      B: "Your reception team handles calls, reminders and coordination manually, and the workload is currently manageable. As patient numbers grow this may become harder to sustain; identifying the most repetitive tasks now could show where simple templates or automation would help.",
      C: "Your reception team appears to spend considerable time on repetitive coordination. There may be opportunities to reduce manual work through better workflows or appropriate automation.",
      D: "Your clinic hasn't yet assessed how much staff time goes into calls, reminders and repeated coordination. Without that picture it is hard to know whether the workload needs attention; asking the team to note these tasks for a week would give a useful baseline.",
    },
  },
  "appointment-utilisation": {
    gapLabel: "Appointment utilisation tracking",
    insights: {
      A: "Your clinic keeps an organised schedule and tries to fill cancelled or vacant slots. This makes good use of consultation time; tracking how often vacated slots are refilled could help you fine-tune the approach.",
      B: "Your clinic maintains a schedule, but vacant slots are not always actively recovered. Unfilled slots are consultation time that other patients could have used; a short waiting list of patients happy to come in earlier could help fill them.",
      C: "Most scheduling at your clinic happens through calls, messages or registers, with limited tracking. That makes cancellations and free slots harder to see; a single shared appointment schedule could give a clearer view of availability.",
      D: "Your clinic doesn't yet have a clear picture of appointment utilisation or missed booking opportunities. Without it, it is difficult to judge whether scheduling could work better; recording cancellations and unfilled slots for a few weeks would make this visible.",
    },
  },
  "google-visibility": {
    gapLabel: "Google visibility assessment",
    insights: {
      A: "Your Google profile is maintained with accurate services, timings, contact details and recent reviews. This helps people searching locally understand your clinic; a regular check will keep the information current.",
      B: "Your clinic is listed on Google, but the information or reviews are not regularly updated. Outdated details can leave prospective patients unsure; a brief monthly check of timings, services and contact details could keep the listing dependable.",
      C: "Your clinic's online information may not be sufficiently developed to help prospective patients assess your services. Adding complete service details, timings and contact information to your listing could make it more useful.",
      D: "Your clinic hasn't recently checked what a potential patient sees when searching for it. It is therefore unclear how the clinic currently appears online; searching for your speciality and area as a patient would is a simple way to find out.",
    },
  },
  "whatsapp-phone-enquiries": {
    gapLabel: "Missed enquiry tracking",
    insights: {
      A: "Enquiries by WhatsApp and phone are handled through an organised process, with timely responses and appointment confirmation. This gives patients a dependable first contact; reviewing response times during your busiest hours could confirm the process holds up under pressure.",
      B: "Your staff respond to WhatsApp and phone enquiries when available, but delays can happen at busy times. Patients who wait may look elsewhere in the meantime; a quick acknowledgement message or a set call-back routine could cover peak hours.",
      C: "Calls or messages to your clinic are sometimes missed, forgotten or answered much later. Patients who don't get a timely reply may not try again; a simple routine for checking and returning missed calls and unanswered messages could help.",
      D: "Your clinic doesn't have a reliable way to identify missed calls or unanswered enquiries. That makes it hard to know how many patients are left waiting; a daily review of the call log and unread messages would make this visible.",
    },
  },
  "online-reviews": {
    gapLabel: "Online review monitoring",
    insights: {
      A: "Your clinic has a consistent process for inviting voluntary patient feedback and reviews. Recent, genuine reviews help new patients feel informed; reading and acknowledging the feedback you receive keeps the process meaningful.",
      B: "Your staff occasionally ask for reviews, but there is no regular process. Reviews may therefore arrive unevenly; a simple, voluntary invitation offered to patients after their visit could make feedback more steady.",
      C: "Your clinic depends on patients to leave reviews on their own. Many satisfied patients don't think to share their experience unless invited; a polite, voluntary invitation after a visit could encourage more of them to do so.",
      D: "Your clinic rarely monitors or manages its online reviews. Patient feedback, including concerns, may therefore go unnoticed; checking your reviews at a regular interval would show what patients are saying.",
    },
  },
  "digital-patient-acquisition": {
    gapLabel: "Digital acquisition channel assessment",
    insights: {
      A: "Your clinic has a planned approach to online visibility and digital promotion, and reviews how it performs. Continuing to compare which activities bring enquiries will help you focus your effort where it works.",
      B: "Your clinic promotes itself or posts on social media occasionally, but without a consistent plan. Irregular activity makes it difficult to see what is working; a simple monthly plan with one or two channels could bring more consistency.",
      C: "Most of your new patients come through word-of-mouth, with little active digital promotion. Referrals are valuable, but people searching online may not come across the clinic; starting with one well-maintained online channel could widen how new patients find you.",
      D: "Your clinic hasn't yet identified which online channels could help bring in new patients. Without that, it is hard to decide where to put effort; asking new patients how they found the clinic is an easy way to start learning.",
    },
  },
};
