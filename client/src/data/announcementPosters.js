import appliedSciencesAdmissionCards from '../assets/announcements/applied-sciences-admission-cards.webp'
import computingExamApplications from '../assets/announcements/computing-exam-applications.webp'
import geomaticsRepeatCards from '../assets/announcements/geomatics-repeat-cards.webp'
import managementAdmissionCards from '../assets/announcements/management-admission-cards.webp'
import computingRepeatExamApplications from '../assets/announcements/computing-repeat-exam-applications.webp'

// Official announcement posters shown on the student dashboard (in slide order)
export const announcementPosters = [
  {
    id: 'applied-sciences-admission-cards',
    title: 'Issuing of Admission Cards',
    faculty: 'Faculty of Applied Sciences',
    image: appliedSciencesAdmissionCards,
  },
  {
    id: 'computing-exam-applications',
    title: 'Calling Applications for Examination',
    faculty: 'Faculty of Computing',
    image: computingExamApplications,
  },
  {
    id: 'geomatics-repeat-cards',
    title: 'Issuing of Repeat / Medical Admission Cards',
    faculty: 'Faculty of Geomatics',
    image: geomaticsRepeatCards,
  },
  {
    id: 'management-admission-cards',
    title: 'Issuance of Admission Cards',
    faculty: 'Faculty of Management Studies',
    image: managementAdmissionCards,
  },
  {
    id: 'computing-repeat-exam-applications',
    title: 'Calling Applications for Medical / Repeat Examinations',
    faculty: 'Faculty of Computing',
    image: computingRepeatExamApplications,
  },
]
