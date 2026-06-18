export const emergencyNumber = {
  country: 'India',
  primary: '112',
  ambulance: '108',
  police: '100',
  womenHelpline: '1091',
  touristHelpline: '1363',
  source: 'Government/public emergency guidance; verify before production use',
  lastVerified: '2026-06-17'
}

export const emergencyFlows = {
  passport: {
    id: 'passport',
    title: 'Lost Passport',
    accent: 'from-blue-600 to-cyan-500',
    summary: 'Police report, embassy guidance, emergency certificate and identity proof checklist.',
    callType: 'Emergency',
    number: emergencyNumber.primary,
    checklist: [
      'Move to a safe public place and avoid sharing sensitive details with strangers.',
      'Check bags, hotel desk, taxi/ride app, station lost-and-found and nearby police booth.',
      'File a police report or loss report and save the report number.',
      'Collect identity proof: passport copy, visa copy, student/work ID, Aadhaar/PAN if available.',
      'Contact embassy/consulate if you are abroad; contact passport/external-affairs support if inside home country.',
      'Ask for emergency certificate or temporary travel document instructions.',
      'Inform family, university, employer or travel coordinator.',
      'Keep digital copies in offline pack before continuing your journey.'
    ],
    phrases: [
      'I lost my passport.',
      'I need to file a police report.',
      'Where is the nearest embassy or consulate?',
      'I need an emergency travel document.'
    ]
  },
  medical: {
    id: 'medical',
    title: 'Medical Emergency',
    accent: 'from-red-600 to-pink-500',
    summary: 'Ambulance call, hospital checklist, insurance steps and medical phrases.',
    callType: 'Ambulance',
    number: emergencyNumber.ambulance,
    checklist: [
      'Call ambulance or ask a nearby trusted person to call.',
      'Move away from road, fire, crowd or electrical risk if possible.',
      'Tell responders allergies, medicines, blood group and known medical conditions.',
      'Open your emergency contact and share current location.',
      'Go to the nearest hospital or emergency room.',
      'Contact travel/health insurance helpline when stable.',
      'Save bills, reports, prescriptions and doctor notes.',
      'Do not continue travel until cleared by a medical professional.'
    ],
    phrases: [
      'Call an ambulance.',
      'I need a doctor immediately.',
      'I have allergies.',
      'Where is the nearest hospital?'
    ]
  },
  theft: {
    id: 'theft',
    title: 'Robbery / Theft',
    accent: 'from-orange-600 to-red-500',
    summary: 'Police report, bank blocking, evidence checklist and safe-location guidance.',
    callType: 'Police',
    number: emergencyNumber.police,
    checklist: [
      'Move to a bright, public and safer location first.',
      'Do not chase the thief or argue with aggressive people.',
      'Call police and describe time, location, item and suspect direction.',
      'File a report and take the complaint/reference number.',
      'Block cards and freeze payment apps immediately.',
      'Change important passwords from another trusted device.',
      'Contact embassy if passport, visa or foreign ID was stolen.',
      'Keep receipts, photos and police report for insurance claim.'
    ],
    phrases: [
      'I have been robbed.',
      'I need the police.',
      'Please help me block my cards.',
      'I need a police report for insurance.'
    ]
  },
  police: {
    id: 'police',
    title: 'Need Police',
    accent: 'from-violet-600 to-indigo-500',
    summary: 'Call police, what to report, how to stay calm and preserve evidence.',
    callType: 'Police',
    number: emergencyNumber.police,
    checklist: [
      'Call police or ask a nearby official to call.',
      'Share exact location, landmark and current risk.',
      'State whether anyone is injured or weapon involved.',
      'Keep phone on speaker only if safe.',
      'Preserve photos, screenshots, receipts and witness contacts.',
      'Do not sign a document you cannot understand without help.',
      'Request complaint/reference number.',
      'Share status with emergency contact.'
    ],
    phrases: [
      'I need police help.',
      'This is my location.',
      'I want to file a report.',
      'Please call my emergency contact.'
    ]
  },
  embassy: {
    id: 'embassy',
    title: 'Contact Embassy / Support',
    accent: 'from-cyan-600 to-blue-500',
    summary: 'When abroad use embassy/consulate; inside home country use passport/external-affairs support.',
    callType: 'Emergency',
    number: emergencyNumber.primary,
    checklist: [
      'Confirm whether you are abroad or inside your home country.',
      'If abroad, search official embassy/consulate site for the nearest mission.',
      'If inside home country, use passport office/external-affairs support instead of embassy wording.',
      'Prepare identity proof, travel date, local address and police report if applicable.',
      'Ask for emergency certificate, temporary document or repatriation guidance.',
      'Save official address, phone and email in offline pack.',
      'Avoid unofficial agents who ask for cash or passwords.',
      'Update family/university/employer about next steps.'
    ],
    phrases: [
      'I need consular assistance.',
      'I lost my travel document.',
      'I need official passport support.',
      'Can you direct me to the official office?'
    ]
  },
  wallet: {
    id: 'wallet',
    title: 'Lost Wallet / Cards',
    accent: 'from-yellow-600 to-orange-500',
    summary: 'Block cards, secure UPI/payment apps, police report and bank case numbers.',
    callType: 'Emergency',
    number: emergencyNumber.primary,
    checklist: [
      'Move to a safe location before opening banking apps.',
      'Block debit and credit cards from bank app or helpline.',
      'Freeze payment apps, wallets and UPI IDs if suspicious.',
      'Change bank app PIN/password from a trusted device.',
      'File police report if cards, IDs or cash are stolen.',
      'Save bank complaint and card block reference numbers.',
      'Ask a trusted contact for temporary funds if needed.',
      'Keep one backup payment method separate in future travel.'
    ],
    phrases: [
      'I lost my wallet.',
      'I need to block my card.',
      'Where is the nearest police station?',
      'I need help contacting my bank.'
    ]
  },
  phone: {
    id: 'phone',
    title: 'Lost Phone / Device',
    accent: 'from-fuchsia-700 to-pink-500',
    summary: 'SIM blocking, remote lock, account logout, tracking and password change steps.',
    callType: 'Emergency',
    number: emergencyNumber.primary,
    checklist: [
      'Call your number once only if it is safe.',
      'Use Find My Device / Find My iPhone from another trusted device.',
      'Lock the device remotely and display contact message.',
      'Block SIM from carrier support.',
      'Log out of email, banking, payment apps and social accounts.',
      'Change primary email password first, then banking/payment passwords.',
      'File police report if stolen or containing sensitive documents.',
      'Restore essential numbers from offline pack or cloud backup.'
    ],
    phrases: [
      'I lost my phone.',
      'I need to block my SIM card.',
      'Can I use your phone to call emergency contact?',
      'Where is the nearest police station?'
    ]
  },
  translate: {
    id: 'translate',
    title: 'Translation Help',
    accent: 'from-emerald-600 to-teal-500',
    summary: 'Emergency phrases in multiple languages for fast help when language is a barrier.',
    callType: 'Emergency',
    number: emergencyNumber.primary,
    checklist: [
      'Show one short phrase at a time.',
      'Point to your location on map if pronunciation is difficult.',
      'Use official staff: police, hospital, station desk or embassy office.',
      'Avoid sharing OTP, passwords or full banking details.',
      'Copy the phrase and send to a local support contact if needed.',
      'Save useful phrases in offline pack.',
      'Call emergency number if the situation is life-threatening.',
      'Update emergency contact after getting help.'
    ],
    phrases: [
      'I need help.',
      'Call an ambulance.',
      'I lost my passport.',
      'I need the police.',
      'I have been robbed.',
      'Where is the nearest hospital?',
      'I do not speak this language.'
    ]
  }
}

export const emergencyCards = Object.values(emergencyFlows)
