import type { ReportTranslation } from "../types";
import { q } from "./build";

export const reportEn: ReportTranslation = {
  ui: {
    completedOn: "Completed on {date}",
    consultationLabel: "Discuss your clinic audit",
    calendarButton: "Book Your Slot on Calendar",
    chatButton: "Chat With Us on WhatsApp",
    strengthsTitle: "What Your Clinic Is Already Doing Well",
    strengthsText:
      "Your responses also highlight practices that are already helping your clinic operate more effectively.",
    established: "Established practice",
    foundation: "Good foundation",
    noStrengths:
      "Your answers mostly point to processes that could be built up or tracked more closely, so we have not listed strengths here. Completing this audit is a useful first step, and the opportunities below show where to begin.",
    opportunitiesTitleTop: "Your Top 3 Improvement Opportunities",
    opportunitiesTitle: "Your Improvement Opportunities",
    opportunitiesText:
      "Based on your answers, these are the areas where improving your existing processes could make a meaningful difference.",
    priority: "Priority {number}",
    improvementBadge: "Improvement opportunity",
    visibilityBadge: "Visibility gap",
    visibilityNote:
      "This reflects limited tracking. It does not mean the process itself is working poorly.",
    answerIndicates: "What your answer indicates",
    whyMatters: "Why this matters",
    betterProcess: "What a better process could look like",
    chikitraSolution: "Relevant Chikitra solution",
    allStrongTitle: "Your clinic already has strong processes in place",
    allStrongText:
      "None of your answers pointed to an improvement opportunity, so we have not listed any. Your responses suggest organised, proactive processes across patient management and digital presence.",
    keepImprovingTitle: "Optional ideas to keep improving",
    keepImproving: [
      "Review every few months how well your reminders and follow-ups are working.",
      "Keep your Google details and patient feedback up to date as your services change.",
      "Check that your current routines still cope as patient numbers grow.",
    ],
    helpTitle: "How Chikitra Can Help Your Clinic",
    helpText:
      "Chikitra helps clinics identify operational gaps and build more organised, patient-friendly and digitally connected workflows.",
    helpNote:
      "These are the services relevant to the opportunities above. Chikitra could help you assess and implement a suitable workflow.",
    helpNone:
      "Your answers did not point to a specific service. If you would like a second opinion on keeping your processes strong, Chikitra could review them with you.",
    ctaTitle: "Want to Improve These Areas in Your Clinic?",
    ctaTitleStrong: "Want to Talk Through Your Clinic Report?",
    ctaText:
      "Your audit is the first step. Chikitra can help you explore practical ways to improve patient follow-ups, organise clinic operations and strengthen your digital presence.",
    ctaButton: "Discuss My Clinic Report on WhatsApp",
    ctaNote: "Opens WhatsApp with a message you can edit before sending.",
    whatsappMessage:
      "Hello Chikitra, I have completed the Free Clinic Audit. I would like to discuss the improvement opportunities identified in my clinic report.",
    whatsappMessageStrong:
      "Hello Chikitra, I have completed the Free Clinic Audit. I would like to discuss my clinic report.",
    whatsappClinic: "Clinic: {clinic}",
  },
  services: {
    "whatsapp-automation": {
      name: "WhatsApp appointment and reminder automation",
      description:
        "Chikitra could help you set up appointment confirmations and reminders on WhatsApp that suit how your clinic works.",
    },
    "patient-recall": {
      name: "Patient follow-up and recall workflows",
      description:
        "Chikitra could help you design a simple routine for tracking which patients are due and reminding them.",
    },
    "enquiry-management": {
      name: "Patient enquiry management",
      description:
        "Chikitra could help you put in place a way to record, answer and follow up patient enquiries.",
    },
    "clinic-software": {
      name: "Clinic management software assessment, implementation and optimisation",
      description:
        "Chikitra could help you assess which clinic software suits you, and set it up or make better use of what you already have.",
    },
    "reception-workflow": {
      name: "Appointment and reception workflow improvement",
      description:
        "Chikitra could help you map your front-desk and appointment tasks and find ways to simplify them.",
    },
    "google-profile": {
      name: "Google Business Profile optimisation",
      description: "Chikitra could help you complete and maintain your clinic's Google profile.",
    },
    reviews: {
      name: "Patient review and online reputation workflows",
      description:
        "Chikitra could help you set up a voluntary review invitation routine and a way to keep an eye on feedback.",
    },
    "digital-marketing": {
      name: "Digital marketing and online presence improvement",
      description:
        "Chikitra could help you plan and carry out an online presence that suits your clinic.",
    },
  },
  questions: {
    "appointment-no-shows": q(
      "Your clinic proactively contacts patients who miss an appointment instead of simply waiting for them to return. This is a useful patient-recovery practice.",
      "Your team already follows up some missed appointments, which gives you a foundation to make consistent.",
      ["Make appointment recovery more consistent", "Your staff contact patients who miss an appointment when they have time, so some missed appointments may not get a follow-up."],
      ["Recover missed appointments", "Your clinic generally waits for patients to get back in touch after they miss an appointment."],
      ["Improve visibility into missed appointments", "Your clinic does not currently have a clear record of how many booked patients do not turn up."],
      "Patients who miss a visit and hear nothing may not return on their own, which may affect the continuity of their care.",
      "Without a record of missed appointments, it is hard to tell whether no-shows need attention at all.",
      ["Keep a simple list of missed appointments each day.", "Contact each patient with a call or a WhatsApp message.", "Offer a new slot where appropriate and note the outcome."],
      ["Mark each booked appointment as attended, cancelled or missed.", "Look over the list at the end of each week.", "Decide whether missed visits need a follow-up step."],
    ),
    "patient-follow-ups": q(
      "You already record recommended follow-up dates and remind patients when they are due. This supports continuity of care.",
      "Follow-up dates are already shared with patients on the prescription, a foundation that reminders could build on.",
      ["Make follow-up reminders more reliable", "Follow-up dates are given to patients, but returning largely depends on the patient remembering."],
      ["Build a proactive patient recall process", "Patients are expected to remember their own recommended follow-up dates."],
      ["Improve follow-up tracking", "Your clinic cannot easily identify which patients have missed a recommended follow-up."],
      "Patients can easily lose track of dates, and missed follow-ups may affect continuity of care.",
      "Without a view of who is due, it is difficult to reach patients who may need to come back.",
      ["Record each patient who is due for a follow-up.", "Keep a list of upcoming follow-up dates.", "Send a reminder shortly before the date, with the patient's consent."],
      ["Note the follow-up date whenever the doctor recommends one.", "Check the list weekly for visits that did not happen.", "Decide how you would like to reach those patients."],
    ),
    "unconverted-enquiries": q(
      "Your clinic notes enquiries and checks back when someone does not confirm, giving interested people a second chance to book.",
      "Every enquiry already gets a first reply, a good base for more consistent follow-up.",
      ["Make enquiry follow-up more consistent", "Enquiries get a first reply, but checking back depends on how busy your staff are."],
      ["Reconnect with prospective patients", "People who enquire but do not book straight away are generally left to contact the clinic again."],
      ["Improve visibility into enquiries that do not become appointments", "Your clinic does not keep a record of enquiries that never turn into appointments."],
      "People who are still deciding may not hear from the clinic again, which could make it harder for them to book.",
      "Without a record, it is hard to know how many interested people do not go on to book.",
      ["Note every appointment enquiry in a simple register.", "Mark the ones still waiting for confirmation.", "Check back once, politely, and note whether an appointment was booked."],
      ["Log each enquiry and where it came from.", "Mark whether it became an appointment.", "Go through pending enquiries once a week."],
    ),
    "patient-information": q(
      "Patient history is available to your staff straight away in one organised system, which supports smoother repeat visits.",
      "Part of your patient information is already digital, a foundation for bringing records together.",
      ["Make patient information easier to access", "Patient information is spread across the computer and registers or files."],
      ["Reduce time spent searching for patient records", "Your staff often search through registers, paper files or old WhatsApp chats to find earlier visit details."],
      ["Make patient information retrieval more consistent", "Finding a returning patient's earlier details is hit or miss, so your staff may not have a reliable way to retrieve them."],
      "Looking in several places takes time at the front desk and could mean a detail gets overlooked.",
      "When retrieval is unpredictable, it is hard to know how smoothly repeat visits really run.",
      ["Decide on one place where each patient's visit details are kept.", "Record every new visit there in the same way.", "Move older records across gradually, starting with regular patients."],
      ["Look at how visit details are recorded and stored today.", "Note where staff most often get stuck.", "Identify a record-keeping system that suits your clinic."],
    ),
    "reception-workload": q(
      "Routine patient messages at your clinic are organised or automated, leaving your staff time for other work.",
      "Your team already manages routine patient coordination, although there may be opportunities to reduce the manual work involved.",
      ["Reduce repetitive manual coordination", "Your staff handle routine calls and messages by hand, and the workload is manageable for now."],
      ["Free up reception staff time", "A large part of your reception team's day goes into calls, messages and repeat coordination."],
      ["Understand reception workload better", "Your clinic has not yet looked at how much staff time goes into repetitive coordination."],
      "Repetitive manual coordination can reduce the time staff have for patients at the desk and for other responsibilities.",
      "Without a picture of where the time goes, it is hard to know whether the workload needs attention.",
      ["List the calls and messages your team repeats most often.", "Prepare standard messages for confirmations and reminders.", "Consider simple automation for the most repetitive ones."],
      ["Ask the team to note routine tasks for one week.", "Group them into calls, reminders and coordination.", "Identify the ones that could be simplified."],
    ),
    "appointment-utilisation": q(
      "Your clinic keeps an organised schedule and tries to fill cancelled or empty slots, making good use of consultation time.",
      "You already keep an appointment schedule, a sound base for filling empty slots more actively.",
      ["Improve recovery of vacant appointment slots", "You keep a schedule, but cancelled or empty slots are not always actively filled."],
      ["Organise appointment scheduling", "Bookings mostly run on calls, messages or a register, with little tracking."],
      ["Improve appointment utilisation visibility", "Your clinic does not have a clear picture of empty slots or missed booking opportunities."],
      "Limited appointment visibility may make it difficult to spot empty slots that other patients could have used.",
      "Without this picture, it is hard to judge whether scheduling could work better.",
      ["Keep one central appointment schedule.", "Note cancellations as soon as they happen.", "Contact suitable patients when a slot opens up."],
      ["Record cancellations and unfilled slots for a few weeks.", "Compare booked slots with available ones.", "Look for the days or times with regular gaps."],
    ),
    "google-visibility": q(
      "Your clinic maintains an informative Google presence, helping prospective patients find essential information.",
      "Your clinic is already listed on Google, a foundation that regular updates could strengthen.",
      ["Keep your clinic's Google profile updated", "Your clinic is listed online, but its details and reviews are not updated regularly."],
      ["Improve local online discoverability", "Your listing says very little, which may make it harder for prospective patients to evaluate the clinic."],
      ["Understand how prospective patients see your clinic online", "Your clinic has not recently checked what a new patient sees when searching for it."],
      "Incomplete or outdated online information could make it harder for prospective patients to evaluate your clinic.",
      "Until you look, it is hard to know whether the information patients find is accurate.",
      ["Check that your clinic's name, address, timings and phone number are correct on Google.", "Add your services and keep them current.", "Look over the profile and new patient feedback once a month."],
      ["Search Google for your speciality and area, as a patient would.", "Note what appears about your clinic and nearby listings.", "List the details that are missing or out of date."],
    ),
    "whatsapp-phone-enquiries": q(
      "Calls and WhatsApp messages are handled in a set way at your clinic, with a timely reply and a confirmed appointment.",
      "Your staff already reply to calls and messages themselves, a base that a set routine could make dependable in busy hours.",
      ["Improve enquiry response consistency", "Replies depend on when staff are free, which may cause delays during busy hours."],
      ["Reduce missed patient enquiries", "Some calls or messages are missed, forgotten or answered much later."],
      ["Improve visibility into missed enquiries", "Your clinic has no reliable way of knowing which calls or messages went unanswered."],
      "Unanswered or late replies could make it harder for prospective patients to book an appointment.",
      "Without a way to see unanswered enquiries, it is hard to know whether anyone is left waiting.",
      ["Check missed calls and unread messages at set times each day.", "Reply or call back, and note that it was done.", "Use a short acknowledgement message for busy hours."],
      ["Go through the call log and unread WhatsApp messages once a day.", "Note which enquiries got a reply.", "See whether busy hours leave enquiries unanswered."],
    ),
    "online-reviews": q(
      "You have a regular process for inviting voluntary patient feedback and online reviews.",
      "Your staff already ask for reviews now and then, a foundation for a regular, voluntary routine.",
      ["Make patient feedback collection more consistent", "Reviews are requested now and then, but there is no fixed routine."],
      ["Encourage more voluntary patient feedback", "Your clinic leaves it entirely to patients to post a review on their own."],
      ["Improve online reputation visibility", "Your clinic rarely looks at its online reviews or responds to them."],
      "Recent, genuine reviews help new patients feel informed, and an uneven flow may give them less to go on.",
      "Feedback that nobody reads, including concerns, may go unnoticed.",
      ["Invite patients, politely and voluntarily, to share honest feedback after their visit.", "Make it easy with a direct link to your Google profile.", "Read new reviews regularly and respond appropriately."],
      ["Check your online reviews at a fixed interval, such as every two weeks.", "Respond politely to recent feedback.", "Note any points patients raise more than once."],
    ),
    "digital-patient-acquisition": q(
      "Your clinic follows a plan for online visibility and promotion and checks what is working.",
      "Your clinic already promotes itself online from time to time, a foundation for a steadier plan.",
      ["Make digital promotion more consistent", "Your clinic posts or promotes itself online now and then, without a fixed plan."],
      ["Develop additional ways for new patients to find you", "New patients mostly come by word of mouth and walk-ins, with little done online."],
      ["Identify which digital channels could support your clinic's growth", "Your clinic has not yet worked out which online channels could bring in new patients."],
      "Referrals are valuable, but people searching online may not come across your clinic without a steady presence.",
      "Without knowing which channels suit your clinic, it is hard to decide where to put effort.",
      ["Pick one or two online channels that suit your clinic.", "Plan a simple monthly routine for them.", "Ask new patients how they found you, and see what is working."],
      ["Ask every new patient how they found the clinic.", "Look at how you appear in local Google searches.", "Shortlist one or two channels worth trying."],
    ),
  },
};
