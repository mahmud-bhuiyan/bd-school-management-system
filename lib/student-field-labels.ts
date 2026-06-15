export const STUDENT_FIELD_LABELS: Record<string, string> = {
  name: "Full Name",
  nameBn: "Name (Bengali)",
  dateOfBirth: "Date Of Birth",
  gender: "Gender",
  bloodGroup: "Blood Group",
  birthRegistrationNumber: "Birth Registration Number",
  fatherName: "Father's Name",
  motherName: "Mother's Name",
  fatherNid: "Father's NID",
  motherNid: "Mother's NID",
  fatherOccupation: "Father's Occupation",
  motherOccupation: "Mother's Occupation",
  phone: "Guardian Phone",
  emergencyContactPhone: "Emergency Contact Number",
  presentAddress: "Present Address",
  permanentAddress: "Permanent Address",
  classLevel: "Class",
  classId: "Class",
  section: "Section",
  roll: "Roll Number",
  academicSession: "Academic Session",
  admissionDate: "Date Of Admission",
  isActive: "Status",
};

export function labelForStudentField(field: string): string {
  return STUDENT_FIELD_LABELS[field] ?? field;
}
