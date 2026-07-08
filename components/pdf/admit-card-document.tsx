import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";
import type { AdmitCardTermValue } from "@/lib/admit-card-terms";
import { formatExamTitle } from "@/lib/admit-card-terms";

export type AdmitCardDocumentProps = {
  schoolName: string;
  logoUrl?: string;
  address?: string;
  contactPhone?: string;
  primaryColor: string;
  studentName: string;
  studentNameBn?: string;
  fatherName: string;
  motherName: string;
  className: string;
  section: string;
  roll: number;
  studentId: string;
  dateOfBirth: string;
  gender: string;
  term: AdmitCardTermValue;
  academicSession: number;
};

function genderLabel(gender: string): string {
  if (gender === "male") return "Male";
  if (gender === "female") return "Female";
  return "Other";
}

function createStyles(primaryColor: string) {
  return StyleSheet.create({
    page: {
      padding: 36,
      fontFamily: "Helvetica",
      fontSize: 10,
      color: "#1e293b",
    },
    border: {
      borderWidth: 2,
      borderColor: primaryColor,
      padding: 20,
      flex: 1,
    },
    header: {
      alignItems: "center",
      marginBottom: 16,
    },
    logo: {
      width: 56,
      height: 56,
      marginBottom: 8,
      objectFit: "contain",
    },
    schoolName: {
      fontSize: 16,
      fontWeight: "bold",
      color: primaryColor,
      textAlign: "center",
    },
    schoolMeta: {
      fontSize: 9,
      color: "#64748b",
      textAlign: "center",
      marginTop: 4,
    },
    title: {
      fontSize: 14,
      fontWeight: "bold",
      textAlign: "center",
      marginTop: 12,
      marginBottom: 4,
      letterSpacing: 1,
      color: primaryColor,
    },
    examTitle: {
      fontSize: 11,
      textAlign: "center",
      marginBottom: 16,
      color: "#334155",
    },
    bodyRow: {
      flexDirection: "row",
      gap: 16,
      marginBottom: 16,
    },
    photoBox: {
      width: 90,
      height: 110,
      borderWidth: 1,
      borderColor: "#94a3b8",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#f8fafc",
    },
    photoLabel: {
      fontSize: 8,
      color: "#94a3b8",
    },
    details: {
      flex: 1,
      gap: 6,
    },
    detailRow: {
      flexDirection: "row",
      borderBottomWidth: 1,
      borderBottomColor: "#e2e8f0",
      paddingBottom: 4,
    },
    label: {
      width: 100,
      fontWeight: "bold",
      color: "#475569",
    },
    value: {
      flex: 1,
      color: "#0f172a",
    },
    footer: {
      marginTop: "auto",
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: "#e2e8f0",
    },
    centreLabel: {
      fontSize: 9,
      fontWeight: "bold",
      color: "#475569",
      marginBottom: 2,
    },
    centreValue: {
      fontSize: 9,
      color: "#334155",
      marginBottom: 12,
    },
    signatures: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: 24,
      marginBottom: 12,
    },
    signatureBlock: {
      width: "40%",
      alignItems: "center",
    },
    signatureLine: {
      width: "100%",
      borderTopWidth: 1,
      borderTopColor: "#64748b",
      marginBottom: 4,
    },
    signatureLabel: {
      fontSize: 9,
      color: "#64748b",
    },
    note: {
      fontSize: 8,
      color: "#64748b",
      textAlign: "center",
      fontStyle: "italic",
    },
  });
}

function DetailRow({
  label,
  value,
  styles,
}: {
  label: string;
  value: string;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

export default function AdmitCardDocument(props: AdmitCardDocumentProps) {
  const styles = createStyles(props.primaryColor);
  const examTitle = formatExamTitle(props.term, props.academicSession);
  const centreLine = [props.schoolName, props.address].filter(Boolean).join(", ");

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.border}>
          <View style={styles.header}>
            {props.logoUrl ? (
              <Image src={props.logoUrl} style={styles.logo} />
            ) : null}
            <Text style={styles.schoolName}>{props.schoolName}</Text>
            {props.address ? <Text style={styles.schoolMeta}>{props.address}</Text> : null}
            {props.contactPhone ? (
              <Text style={styles.schoolMeta}>Phone: {props.contactPhone}</Text>
            ) : null}
            <Text style={styles.title}>ADMIT CARD</Text>
            <Text style={styles.examTitle}>{examTitle}</Text>
          </View>

          <View style={styles.bodyRow}>
            <View style={styles.photoBox}>
              <Text style={styles.photoLabel}>Photo</Text>
            </View>
            <View style={styles.details}>
              <DetailRow label="Name" value={props.studentName} styles={styles} />
              {props.studentNameBn ? (
                <DetailRow label="Name (Bn)" value={props.studentNameBn} styles={styles} />
              ) : null}
              <DetailRow label="Father's Name" value={props.fatherName} styles={styles} />
              <DetailRow label="Mother's Name" value={props.motherName} styles={styles} />
              <DetailRow label="Class" value={props.className} styles={styles} />
              <DetailRow label="Section" value={props.section} styles={styles} />
              <DetailRow label="Roll" value={String(props.roll)} styles={styles} />
              <DetailRow label="Student ID" value={props.studentId} styles={styles} />
              <DetailRow label="Date of Birth" value={props.dateOfBirth} styles={styles} />
              <DetailRow label="Gender" value={genderLabel(props.gender)} styles={styles} />
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.centreLabel}>Examination Centre</Text>
            <Text style={styles.centreValue}>{centreLine || props.schoolName}</Text>
            <View style={styles.signatures}>
              <View style={styles.signatureBlock}>
                <View style={styles.signatureLine} />
                <Text style={styles.signatureLabel}>Class Teacher</Text>
              </View>
              <View style={styles.signatureBlock}>
                <View style={styles.signatureLine} />
                <Text style={styles.signatureLabel}>Headmaster</Text>
              </View>
            </View>
            <Text style={styles.note}>Bring this admit card to the examination hall.</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}

export async function renderAdmitCardPdfBuffer(props: AdmitCardDocumentProps): Promise<Buffer> {
  const buffer = await renderToBuffer(<AdmitCardDocument {...props} />);
  return Buffer.from(buffer);
}
