const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");

let testEnv;
const PROJECT_ID = process.env.GCP_PROJECT || "demo-no-project";
const STUDENT_UID = "student_alice_101";
const FARMER_UID = "farmer_rahul_202";
const ADMIN_UID = "super_admin_999";
const STAFF_UID = "staff_admin_303";
const ADMIN_EMAIL = "mondalsayan9932@gmail.com";

const [emulatorHost, emulatorPortStr] = (
  process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8085"
).split(":");
const emulatorPort = parseInt(emulatorPortStr, 10);

function pastTime(msAgo = 2000) {
  return new Date(Date.now() - msAgo);
}

before(async () => {
  const rules = fs.readFileSync("./firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: emulatorHost,
      port: emulatorPort,
    },
  });
});

after(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

beforeEach(async () => {
  if (testEnv) {
    await testEnv.clearFirestore();
  }
});

test("Unauthenticated users can read intended public collections but are strictly blocked from private collections and all writes", async () => {
  const db = testEnv.unauthenticatedContext().firestore();
  await assertSucceeds(db.collection("studyMaterials").where("published", "==", true).get());
  await assertSucceeds(db.collection("communityPosts").where("status", "==", "ACTIVE").get());
  await assertSucceeds(db.collection("marketPrices").where("published", "==", true).get());
  await assertSucceeds(db.collection("appSettings").doc("global").get());

  // Private & sensitive collections MUST remain strictly blocked
  await assertFails(db.collection("users").doc(STUDENT_UID).get());
  await assertFails(db.collection("users").doc(STUDENT_UID).collection("transactions").get());
  await assertFails(db.collection("users").doc(STUDENT_UID).collection("budgets").get());
  await assertFails(db.collection("farmerQueries").where("userId", "==", FARMER_UID).get());
  await assertFails(db.collection("doubtChats").where("studentId", "==", STUDENT_UID).get());
  await assertFails(db.collection("admins").get());
  await assertFails(db.collection("studyMaterials").where("published", "==", false).get());
});

test("User profile: owner create/read/update succeeds; PII & role escalation blocked", async () => {
  const studentDb = testEnv.authenticatedContext(STUDENT_UID, {
    email: "alice@agri.edu.in",
    email_verified: true,
  }).firestore();
  const farmerDb = testEnv.authenticatedContext(FARMER_UID, {
    email: "rahul@farm.in",
    email_verified: true,
  }).firestore();
  const ts = pastTime(5000);

  await assertSucceeds(
    studentDb.collection("users").doc(STUDENT_UID).set({
      userId: STUDENT_UID,
      displayName: "Alice Sen",
      email: "alice@agri.edu.in",
      role: "STUDENT",
      institutionOrVillage: "BCKV Nadia",
      district: "Nadia",
      semester: 3,
      language: "EN",
      photoUrl: "https://lh3.googleusercontent.com/a/alice-avatar",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Farmer registration with valid FARMER role succeeds
  await assertSucceeds(
    farmerDb.collection("users").doc(FARMER_UID).set({
      userId: FARMER_UID,
      displayName: "Rahul Das",
      email: "rahul@farm.in",
      role: "FARMER",
      institutionOrVillage: "Memari",
      district: "Purba Bardhaman",
      semester: 0,
      language: "BN",
      photoUrl: "https://lh3.googleusercontent.com/a/rahul-avatar",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Owner can read & partially update profile
  await assertSucceeds(studentDb.collection("users").doc(STUDENT_UID).get());
  await assertSucceeds(
    studentDb.collection("users").doc(STUDENT_UID).update({
      semester: 4,
      language: "BN",
      updatedAt: pastTime(1000),
    })
  );

  // PII Blanket Test: Farmer cannot read Student's profile or list users
  await assertFails(farmerDb.collection("users").doc(STUDENT_UID).get());
  await assertFails(farmerDb.collection("users").get());

  // Role Escalation Test: Public users can NEVER register or promote themselves as ADMIN or FOUNDER
  await assertFails(
    testEnv.authenticatedContext("rogue_user_1").firestore().collection("users").doc("rogue_user_1").set({
      userId: "rogue_user_1",
      displayName: "Hacker",
      email: "rogue@farm.in",
      role: "ADMIN",
      institutionOrVillage: "Village",
      district: "Hooghly",
      semester: 0,
      language: "EN",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    testEnv.authenticatedContext("rogue_user_2").firestore().collection("users").doc("rogue_user_2").set({
      userId: "rogue_user_2",
      displayName: "Fake Founder",
      email: "fakefounder@farm.in",
      role: "FOUNDER",
      institutionOrVillage: "Village",
      district: "Hooghly",
      semester: 0,
      language: "EN",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    studentDb.collection("users").doc(STUDENT_UID).update({
      isVerified: true,
      updatedAt: pastTime(500),
    })
  );
  // Future timestamp rejected
  await assertFails(
    studentDb.collection("users").doc(STUDENT_UID).update({
      district: "Bardhaman",
      updatedAt: new Date(Date.now() + 60000),
    })
  );
});

test("Student Money Manager: strictly private to owning student (even admin denied)", async () => {
  const studentDb = testEnv.authenticatedContext(STUDENT_UID).firestore();
  const farmerDb = testEnv.authenticatedContext(FARMER_UID).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const ts = pastTime(5000);

  // Create transaction matching Kotlin MoneyRepository payload (no @DocumentId 'id')
  await assertSucceeds(
    studentDb.collection("users").doc(STUDENT_UID).collection("transactions").doc("tx_1").set({
      title: "Hostel Mess Bill",
      amount: 2400.0,
      type: "EXPENSE",
      category: "FOOD_MESS",
      note: "Monthly mess fees",
      dateLabel: "2026-11-20",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Create with optional sharedWith omitted vs provided
  await assertSucceeds(
    studentDb.collection("users").doc(STUDENT_UID).collection("transactions").doc("tx_2").set({
      title: "Shared Lab Kit",
      amount: 450.0,
      type: "EXPENSE",
      category: "SHARED",
      note: "Split with roommate",
      dateLabel: "2026-11-20",
      sharedWith: "Rohan",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Add personal INCOME record
  await assertSucceeds(
    studentDb.collection("users").doc(STUDENT_UID).collection("transactions").doc("tx_income").set({
      title: "ICAR Scholarship Stipend",
      amount: 5000.0,
      type: "INCOME",
      category: "SCHOLARSHIP",
      note: "Monthly stipend credit",
      dateLabel: "2026-11-01",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // List own transactions succeeds
  await assertSucceeds(
    studentDb.collection("users").doc(STUDENT_UID).collection("transactions").get()
  );

  // Edit personal EXPENSE and INCOME records preserving createdAt succeeds
  await assertSucceeds(
    studentDb.collection("users").doc(STUDENT_UID).collection("transactions").doc("tx_1").update({
      title: "Hostel Mess Bill (Revised)",
      amount: 2500.0,
      note: "Added evening tea",
      updatedAt: pastTime(1000),
    })
  );
  await assertSucceeds(
    studentDb.collection("users").doc(STUDENT_UID).collection("transactions").doc("tx_income").update({
      title: "ICAR Merit Scholarship",
      amount: 5500.0,
      updatedAt: pastTime(900),
    })
  );

  // Delete own personal record succeeds
  await assertSucceeds(
    studentDb.collection("users").doc(STUDENT_UID).collection("transactions").doc("tx_2").delete()
  );

  // Extra @DocumentId 'id' field rejected
  await assertFails(
    studentDb.collection("users").doc(STUDENT_UID).collection("transactions").doc("tx_3").set({
      id: "tx_3",
      title: "Bad Doc",
      amount: 100.0,
      type: "EXPENSE",
      category: "OTHER",
      note: "",
      dateLabel: "2026-11-20",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Cross-user, Staff, and Founder/Owner access ALL DENIED for private student finances
  await assertFails(
    farmerDb.collection("users").doc(STUDENT_UID).collection("transactions").get()
  );
  await assertFails(
    farmerDb.collection("users").doc(STUDENT_UID).collection("transactions").doc("tx_1").update({
      amount: 1.0,
      updatedAt: pastTime(500),
    })
  );
  await assertFails(
    farmerDb.collection("users").doc(STUDENT_UID).collection("transactions").doc("tx_1").delete()
  );
  await assertFails(
    adminDb.collection("users").doc(STUDENT_UID).collection("transactions").get()
  );
  await assertFails(
    adminDb.collection("users").doc(STUDENT_UID).collection("transactions").doc("tx_1").get()
  );
  await assertFails(
    adminDb.collection("users").doc(STUDENT_UID).collection("transactions").doc("tx_1").delete()
  );

  // Budget & Savings Goal: owner create, edit, delete succeed; Founder & other users denied
  await assertSucceeds(
    studentDb.collection("users").doc(STUDENT_UID).collection("budgets").doc("goal_1").set({
      name: "November Budget",
      kind: "MONTHLY_BUDGET",
      targetAmount: 8000.0,
      savedAmount: 1500.0,
      monthKey: "2026-11",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    studentDb.collection("users").doc(STUDENT_UID).collection("budgets").doc("goal_1").update({
      targetAmount: 8500.0,
      savedAmount: 2000.0,
      updatedAt: pastTime(800),
    })
  );
  await assertFails(
    farmerDb.collection("users").doc(STUDENT_UID).collection("budgets").doc("goal_1").get()
  );
  await assertFails(
    adminDb.collection("users").doc(STUDENT_UID).collection("budgets").get()
  );
  await assertSucceeds(
    studentDb.collection("users").doc(STUDENT_UID).collection("budgets").doc("goal_1").delete()
  );
});

test("Farmer Queries: owner isolation, filtered list, admin reply, and RESOLVED terminal lock", async () => {
  const farmerDb = testEnv.authenticatedContext(FARMER_UID).firestore();
  const studentDb = testEnv.authenticatedContext(STUDENT_UID).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const ts = pastTime(5000);

  await assertSucceeds(
    farmerDb.collection("farmerQueries").doc("q_1").set({
      userId: FARMER_UID,
      farmerName: "Rahul Das",
      cropName: "Aman Paddy",
      category: "DISEASE",
      description: "Brown diamond-shaped lesions appearing on paddy leaves after rain.",
      district: "Purba Bardhaman",
      hasImage: true,
      imageSummary: "Suspected rice blast lesions on leaf blades.",
      status: "OPEN",
      adminReply: "",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Farmer filtered query succeeds; unfiltered query fails
  await assertSucceeds(
    farmerDb.collection("farmerQueries").where("userId", "==", FARMER_UID).get()
  );
  await assertFails(farmerDb.collection("farmerQueries").get());

  // Other user cannot read or tamper with farmer's private query
  await assertFails(studentDb.collection("farmerQueries").doc("q_1").get());
  await assertFails(
    studentDb.collection("farmerQueries").where("userId", "==", FARMER_UID).get()
  );

  // Farmer can edit while OPEN
  await assertSucceeds(
    farmerDb.collection("farmerQueries").doc("q_1").update({
      description: "Updated: lesions spreading rapidly across lower leaves.",
      updatedAt: pastTime(2000),
    })
  );

  // Admin can list all queries and resolve with expert reply
  await assertSucceeds(adminDb.collection("farmerQueries").get());
  await assertSucceeds(
    adminDb.collection("farmerQueries").doc("q_1").update({
      status: "RESOLVED",
      adminReply: "Apply Tricyclazole 75% WP as per KVK dosage after consulting local AO.",
      updatedAt: pastTime(1000),
    })
  );

  // Terminal State Locking: Farmer can no longer edit once RESOLVED
  await assertFails(
    farmerDb.collection("farmerQueries").doc("q_1").update({
      description: "Trying to edit after resolution",
      updatedAt: pastTime(500),
    })
  );
});

test("Email Spoofing Test & Admin Content Management (Study, Quizzes, Careers, Settings)", async () => {
  const spoofedAdminDb = testEnv.authenticatedContext("spoof_uid", {
    email: ADMIN_EMAIL,
    email_verified: false, // Unverified spoof!
  }).firestore();
  const realAdminDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const studentDb = testEnv.authenticatedContext(STUDENT_UID).firestore();
  const ts = pastTime(4000);

  const studyPayload = {
    title: "Fundamentals of Agronomy - Sem 1 Notes",
    semester: 1,
    subject: "Agronomy",
    category: "NOTES_PDF",
    summary: "Complete ICAR syllabus notes on tillage, soil tilth, and crop geometry.",
    resourceUrl: "https://icar.org.in",
    published: true,
    createdBy: "spoof_uid",
    createdAt: ts,
    updatedAt: ts,
  };

  // Unverified spoof email MUST be rejected
  await assertFails(spoofedAdminDb.collection("studyMaterials").doc("m_1").set(studyPayload));

  // Real verified Super Admin succeeds
  await assertSucceeds(
    realAdminDb.collection("studyMaterials").doc("m_1").set({
      ...studyPayload,
      createdBy: ADMIN_UID,
    })
  );

  // Student can query published materials, cannot query unfiltered or write
  await assertSucceeds(
    studentDb.collection("studyMaterials").where("published", "==", true).get()
  );
  await assertFails(studentDb.collection("studyMaterials").get());
  await assertFails(
    studentDb.collection("studyMaterials").doc("m_2").set({
      ...studyPayload,
      createdBy: STUDENT_UID,
    })
  );

  // Admin manages global settings and staff roles
  await assertSucceeds(
    realAdminDb.collection("appSettings").doc("global").set({
      whatsappNumber: "+919876543210",
      supportEmail: "support@gurujivision.in",
      aboutText: "Guru Ji Vision empowers Indian agriculture students and farmers.",
      heroHeadline: "Smart Agriculture & Education Ecosystem",
      updatedAt: ts,
    })
  );
  await assertSucceeds(studentDb.collection("appSettings").doc("global").get());
  await assertFails(
    studentDb.collection("appSettings").doc("global").update({
      whatsappNumber: "+910000000000",
      updatedAt: pastTime(500),
    })
  );

  // Super Admin adds staff admin who then gains admin write access
  await assertSucceeds(
    realAdminDb.collection("admins").doc(STAFF_UID).set({
      email: "staff@gurujivision.in",
      roleTitle: "Content Moderator",
      addedBy: ADMIN_UID,
      createdAt: ts,
    })
  );
  const staffDb = testEnv.authenticatedContext(STAFF_UID).firestore();
  await assertSucceeds(
    staffDb.collection("announcements").doc("ann_1").set({
      title: "ICAR JRF Mock Test Open",
      message: "Attempt Semester 4 Agronomy MCQ set before Friday.",
      audience: "STUDENTS",
      active: true,
      createdBy: STAFF_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );
});

test("Community Posts: creation, +1 helpful upvote, and admin moderation", async () => {
  const studentDb = testEnv.authenticatedContext(STUDENT_UID).firestore();
  const farmerDb = testEnv.authenticatedContext(FARMER_UID).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const ts = pastTime(4000);

  await assertSucceeds(
    studentDb.collection("communityPosts").doc("post_1").set({
      authorId: STUDENT_UID,
      authorName: "Alice Sen",
      collegeGroup: "BCKV Nadia",
      topic: "DOUBT",
      title: "Difference between SRI and conventional paddy transplanting?",
      body: "Can someone explain exact spacing and water schedule in SRI method?",
      helpfulCount: 0,
      status: "ACTIVE",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Active filtered query succeeds
  await assertSucceeds(
    farmerDb.collection("communityPosts").where("status", "==", "ACTIVE").get()
  );

  // Another user can upvote helpfulCount by +1 only
  await assertSucceeds(
    farmerDb.collection("communityPosts").doc("post_1").update({
      helpfulCount: 1,
      updatedAt: pastTime(1500),
    })
  );
  // Jumping by +5 fails
  await assertFails(
    farmerDb.collection("communityPosts").doc("post_1").update({
      helpfulCount: 6,
      updatedAt: pastTime(1000),
    })
  );

  // Admin can moderate post to HIDDEN
  await assertSucceeds(
    adminDb.collection("communityPosts").doc("post_1").update({
      status: "HIDDEN",
      updatedAt: pastTime(500),
    })
  );
});

test("Owner Monitoring Telemetry: AI usage, activity, examStats, errorLogs & contentReports strictly owner-scoped", async () => {
  const studentDb = testEnv.authenticatedContext(STUDENT_UID, {
    email: "alice@agri.edu.in",
    email_verified: true,
  }).firestore();
  const staffDb = testEnv.authenticatedContext(STAFF_UID, {
    email: "staff@gurujivision.in",
    email_verified: true,
  }).firestore();
  const ownerDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const ts = pastTime(4000);

  // Add staff admin first as Super Admin
  await assertSucceeds(
    ownerDb.collection("admins").doc(STAFF_UID).set({
      email: "staff@gurujivision.in",
      roleTitle: "Moderator",
      addedBy: ADMIN_UID,
      createdAt: ts,
    })
  );

  // Staff admin CANNOT escalate by adding another admin (Super Admin only)
  await assertFails(
    staffDb.collection("admins").doc("rogue_uid").set({
      email: "rogue@bad.com",
      roleTitle: "Admin",
      addedBy: STAFF_UID,
      createdAt: ts,
    })
  );

  // Student logs real AI usage, activity event, exam stat, error log, and content report
  await assertSucceeds(
    studentDb.collection("aiUsageLogs").doc("ai_1").set({
      userId: STUDENT_UID,
      modelName: "gemini-3.8-flash",
      feature: "AI_CHAT",
      language: "BN",
      promptTokens: 120,
      outputTokens: 340,
      latencyMs: 1450,
      success: true,
      hasImage: false,
      createdAt: ts,
    })
  );
  await assertSucceeds(
    studentDb.collection("activityEvents").doc("ev_1").set({
      userId: STUDENT_UID,
      userRole: "STUDENT",
      eventType: "STUDY_VIEW",
      module: "STUDENT",
      detail: "Opened Sem 1 Agronomy Notes",
      createdAt: ts,
    })
  );
  await assertSucceeds(
    studentDb.collection("examStats").doc("ex_1").set({
      userId: STUDENT_UID,
      semester: 1,
      score: 3,
      totalQuestions: 3,
      percentage: 100,
      createdAt: ts,
    })
  );
  await assertSucceeds(
    studentDb.collection("errorLogs").doc("err_1").set({
      userId: STUDENT_UID,
      source: "AI_LOGIC",
      severity: "WARNING",
      module: "AI_ASSISTANT",
      message: "Request timed out after 60 seconds.",
      resolved: false,
      createdAt: ts,
    })
  );
  await assertSucceeds(
    studentDb.collection("contentReports").doc("rep_1").set({
      reporterId: STUDENT_UID,
      reporterName: "Alice Sen",
      targetType: "COMMUNITY_POST",
      targetId: "post_1",
      targetTitle: "Spam post",
      reason: "Off-topic advertisement",
      status: "PENDING",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Non-owner (Student AND Staff) CANNOT list owner-only telemetry (aiUsageLogs, activityEvents, errorLogs)
  await assertFails(studentDb.collection("aiUsageLogs").get());
  await assertFails(staffDb.collection("aiUsageLogs").get());
  await assertFails(studentDb.collection("activityEvents").get());
  await assertFails(staffDb.collection("activityEvents").get());
  await assertFails(studentDb.collection("errorLogs").get());
  await assertFails(staffDb.collection("errorLogs").get());

  // Platform Owner (Super Admin) CAN read all monitoring streams and resolve alerts/reports
  await assertSucceeds(ownerDb.collection("aiUsageLogs").get());
  await assertSucceeds(ownerDb.collection("activityEvents").get());
  await assertSucceeds(ownerDb.collection("examStats").get());
  await assertSucceeds(ownerDb.collection("errorLogs").get());
  await assertSucceeds(ownerDb.collection("contentReports").get());

  await assertSucceeds(
    ownerDb.collection("errorLogs").doc("err_1").update({ resolved: true })
  );
  await assertSucceeds(
    ownerDb.collection("contentReports").doc("rep_1").update({
      status: "ACTION_TAKEN",
      updatedAt: pastTime(1000),
    })
  );

  // Owner updates module feature flags and exact WhatsApp Group Invite URL on appSettings/global
  await assertSucceeds(
    ownerDb.collection("appSettings").doc("global").set({
      whatsappNumber: "+919000000000",
      whatsappGroupInviteUrl: "https://chat.whatsapp.com/FUtzkunI4u097tdsa1dIxl?s=cl&p=a&iam=2",
      supportEmail: ADMIN_EMAIL,
      aboutText: "Guru Ji Vision Ecosystem",
      heroHeadline: "Empowering Indian Agriculture",
      studentModuleEnabled: true,
      moneyManagerEnabled: true,
      farmerModuleEnabled: true,
      toolsModuleEnabled: true,
      aiAssistantEnabled: false,
      careerModuleEnabled: true,
      communityModuleEnabled: true,
      maintenanceBanner: "Scheduled AI upgrade in progress",
      updatedAt: pastTime(500),
    })
  );

  // Staff admin CANNOT mutate Founder-only appSettings/global or list /users
  await assertFails(
    staffDb.collection("appSettings").doc("global").update({
      aiAssistantEnabled: true,
      updatedAt: pastTime(300),
    })
  );
  await assertFails(staffDb.collection("users").get());
});

test("Founder Custom Claims & Immutable Admin Audit Logs strictly enforced", async () => {
  const founderClaimDb = testEnv.authenticatedContext("founder_claim_uid", {
    email: "founder-claim@gurujivision.in",
    email_verified: true,
    founder: true,
    role: "FOUNDER",
  }).firestore();
  const studentDb = testEnv.authenticatedContext(STUDENT_UID, {
    email: "alice@agri.edu.in",
    email_verified: true,
  }).firestore();
  const farmerDb = testEnv.authenticatedContext(FARMER_UID, {
    email: "rahul@farm.in",
    email_verified: true,
  }).firestore();
  const ts = pastTime(3000);

  // Founder with server-side custom claim can create & read audit logs
  await assertSucceeds(
    founderClaimDb.collection("adminAuditLogs").doc("audit_1").set({
      actorUid: "founder_claim_uid",
      actorEmail: "founder-claim@gurujivision.in",
      action: "SETTINGS_UPDATED",
      targetType: "APP_SETTINGS",
      targetId: "global",
      summary: "Updated WhatsApp Group Invite URL and module flags",
      createdAt: ts,
    })
  );
  await assertSucceeds(founderClaimDb.collection("adminAuditLogs").get());

  // Audit logs are strictly IMMUTABLE (even Founder cannot edit or delete)
  await assertFails(
    founderClaimDb.collection("adminAuditLogs").doc("audit_1").update({
      summary: "Tampered log",
    })
  );
  await assertFails(
    founderClaimDb.collection("adminAuditLogs").doc("audit_1").delete()
  );

  // Ordinary Students and Farmers are completely blocked from reading or writing audit logs
  await assertFails(studentDb.collection("adminAuditLogs").get());
  await assertFails(farmerDb.collection("adminAuditLogs").get());
  await assertFails(
    studentDb.collection("adminAuditLogs").doc("audit_fake").set({
      actorUid: STUDENT_UID,
      actorEmail: "alice@agri.edu.in",
      action: "FAKE",
      targetType: "NONE",
      targetId: "x",
      summary: "Student trying to write audit log",
      createdAt: ts,
    })
  );
});

test("Meeting Zone: authorized professors & Founder can create/edit/delete meetings; students are read-only", async () => {
  const studentDb = testEnv.authenticatedContext(STUDENT_UID, {
    email: "alice@agri.edu.in",
    email_verified: true,
  }).firestore();
  const prof1Db = testEnv.authenticatedContext("prof_uid_anulina", {
    email: "anuman.lin@gmail.com",
    email_verified: true,
  }).firestore();
  const prof2Db = testEnv.authenticatedContext("prof_uid_sudip", {
    email: "sudipbhattacharya234@gmail.com",
    email_verified: true,
  }).firestore();
  const ownerDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const ts = pastTime(4000);

  const meetingPayload = {
    title: "Plant Tissue Culture Live Workshop",
    subject: "Botany",
    description: "Micropropagation protocols, MS media preparation, and Q&A.",
    meetUrl: "https://meet.google.com/abc-defg-hij",
    scheduledDate: "2026-12-01",
    scheduledTime: "04:00 PM",
    scheduledAtEpochMs: Date.now() + 86400000,
    hostName: "Dr. Anulina Manna",
    hostUid: "prof_uid_anulina",
    notifyStudents: true,
    published: true,
    createdAt: ts,
    updatedAt: ts,
  };

  // Student CANNOT create a meeting
  await assertFails(
    studentDb.collection("meetings").doc("meet_bad").set({
      ...meetingPayload,
      hostUid: STUDENT_UID,
    })
  );

  // Non-Google-Meet URL is rejected
  await assertFails(
    prof1Db.collection("meetings").doc("meet_bad_url").set({
      ...meetingPayload,
      meetUrl: "https://evil.example.com/fake-meet",
    })
  );

  // Authorized professor CAN create a valid Google Meet session and broadcast a student notice
  await assertSucceeds(prof1Db.collection("meetings").doc("meet_1").set(meetingPayload));
  await assertSucceeds(
    prof1Db.collection("announcements").doc("meet_notice_1").set({
      title: "Upcoming Live Class: Plant Tissue Culture Live Workshop",
      message: "Join Dr. Anulina Manna on 2026-12-01 at 04:00 PM via Meeting Zone.",
      audience: "STUDENTS",
      active: true,
      createdBy: "prof_uid_anulina",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Student CAN read published meetings with aligned filter, CANNOT edit or delete
  await assertSucceeds(studentDb.collection("meetings").where("published", "==", true).get());
  await assertFails(
    studentDb.collection("meetings").doc("meet_1").update({
      title: "Hacked title",
      updatedAt: pastTime(500),
    })
  );
  await assertFails(studentDb.collection("meetings").doc("meet_1").delete());

  // Another professor CANNOT edit or delete Dr. Anulina's meeting
  await assertFails(
    prof2Db.collection("meetings").doc("meet_1").update({
      title: "Hijacked by another prof",
      updatedAt: pastTime(500),
    })
  );
  await assertFails(prof2Db.collection("meetings").doc("meet_1").delete());

  // Original host professor CAN edit their meeting
  await assertSucceeds(
    prof1Db.collection("meetings").doc("meet_1").update({
      scheduledTime: "05:00 PM",
      updatedAt: pastTime(500),
    })
  );

  // Founder / Owner CAN edit & delete any meeting
  await assertSucceeds(
    ownerDb.collection("meetings").doc("meet_1").update({
      title: "Plant Tissue Culture Live Workshop (Updated)",
      updatedAt: pastTime(300),
    })
  );
  await assertSucceeds(ownerDb.collection("meetings").doc("meet_1").delete());
});

test("Doubt Zone: strict 1-on-1 student-professor privacy (other students, other professors & Admin ALL denied)", async () => {
  const student1Uid = STUDENT_UID;
  const student2Uid = "student_bob_404";
  const prof1Uid = "prof_uid_anulina";
  const prof2Uid = "prof_uid_sudip";
  const profMonirulUid = "prof_uid_monirul";

  const student1Db = testEnv.authenticatedContext(student1Uid, {
    email: "alice@agri.edu.in",
    email_verified: true,
  }).firestore();
  const student2Db = testEnv.authenticatedContext(student2Uid, {
    email: "bob@agri.edu.in",
    email_verified: true,
  }).firestore();
  const prof1Db = testEnv.authenticatedContext(prof1Uid, {
    email: "anuman.lin@gmail.com",
    email_verified: true,
  }).firestore();
  const prof2Db = testEnv.authenticatedContext(prof2Uid, {
    email: "sudipbhattacharya234@gmail.com",
    email_verified: true,
  }).firestore();
  const profMonirulDb = testEnv.authenticatedContext(profMonirulUid, {
    email: "monirul.personal@gmail.com",
    email_verified: true,
  }).firestore();
  const ownerDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const ts = pastTime(5000);

  // Founder manages Professor profiles & links Dr. Monirul Haque via professorAccounts
  await assertSucceeds(
    ownerDb.collection("professors").doc("prof_monirul_haque").set({
      name: "Dr. Monirul Haque",
      designation: "Assistant Professor",
      qualification: "",
      subject: "",
      department: "Biological Sciences",
      email: "",
      specialization: "Agricultural Extension and Rural Development Related Advisor",
      avatarUrl: "",
      authorizedUid: profMonirulUid,
      canHostMeetings: true,
      active: true,
      displayOrder: 5,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    ownerDb.collection("professorAccounts").doc(profMonirulUid).set({
      professorId: "prof_monirul_haque",
      email: "monirul.personal@gmail.com",
      canHostMeetings: true,
      active: true,
      addedBy: ADMIN_UID,
      createdAt: ts,
    })
  );

  // Student cannot tamper with professor directory
  await assertFails(
    student1Db.collection("professors").doc("prof_monirul_haque").update({
      name: "Tampered Prof",
      updatedAt: pastTime(1000),
    })
  );
  // Student can read active professor directory
  await assertSucceeds(student1Db.collection("professors").where("active", "==", true).get());

  // Student 1 starts a private chat thread with Dr. Anulina Manna
  const chatId = `prof_anulina_manna__${student1Uid}`;
  await assertSucceeds(
    student1Db.collection("doubtChats").doc(chatId).set({
      studentId: student1Uid,
      studentName: "Alice Sen",
      studentSemester: 3,
      professorId: "prof_anulina_manna",
      professorName: "Dr. Anulina Manna",
      professorEmail: "anuman.lin@gmail.com",
      professorUid: "",
      lastMessagePreview: "Ma'am, how to avoid callus browning in explants?",
      lastSenderRole: "STUDENT",
      unreadForStudent: 0,
      unreadForProfessor: 1,
      studentLastReadAt: ts,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Student 1 sends a text + image message
  await assertSucceeds(
    student1Db.collection("doubtChats").doc(chatId).collection("messages").doc("msg_1").set({
      studentId: student1Uid,
      professorId: "prof_anulina_manna",
      professorEmail: "anuman.lin@gmail.com",
      professorUid: "",
      senderId: student1Uid,
      senderName: "Alice Sen",
      senderRole: "STUDENT",
      text: "Ma'am, how to avoid callus browning in explants?",
      hasImage: true,
      imageBase64: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      readByRecipient: false,
      createdAt: ts,
    })
  );

  // Student 1 can list their own chats & messages
  await assertSucceeds(student1Db.collection("doubtChats").where("studentId", "==", student1Uid).get());
  await assertSucceeds(
    student1Db.collection("doubtChats").doc(chatId).collection("messages").where("studentId", "==", student1Uid).get()
  );

  // Student 2 CANNOT read Student 1's chat room or messages
  await assertFails(student2Db.collection("doubtChats").doc(chatId).get());
  await assertFails(
    student2Db.collection("doubtChats").doc(chatId).collection("messages").doc("msg_1").get()
  );
  await assertFails(student2Db.collection("doubtChats").where("studentId", "==", student1Uid).get());

  // Unassigned Professor 2 (Dr. Sudip) CANNOT read Dr. Anulina's private chat
  await assertFails(prof2Db.collection("doubtChats").doc(chatId).get());
  await assertFails(
    prof2Db.collection("doubtChats").doc(chatId).collection("messages").doc("msg_1").get()
  );

  // CRITICAL: Founder / Admin CANNOT read private student-professor conversations or messages!
  await assertFails(ownerDb.collection("doubtChats").doc(chatId).get());
  await assertFails(ownerDb.collection("doubtChats").get());
  await assertFails(
    ownerDb.collection("doubtChats").doc(chatId).collection("messages").doc("msg_1").get()
  );

  // Assigned Professor 1 (Dr. Anulina Manna) CAN list assigned chats, read messages, mark read, and reply
  await assertSucceeds(
    prof1Db.collection("doubtChats").where("professorEmail", "==", "anuman.lin@gmail.com").get()
  );
  await assertSucceeds(
    prof1Db.collection("doubtChats").doc(chatId).collection("messages").where("professorEmail", "==", "anuman.lin@gmail.com").get()
  );
  await assertSucceeds(
    prof1Db.collection("doubtChats").doc(chatId).collection("messages").doc("msg_1").update({
      readByRecipient: true,
    })
  );
  await assertSucceeds(
    prof1Db.collection("doubtChats").doc(chatId).collection("messages").doc("msg_2").set({
      studentId: student1Uid,
      professorId: "prof_anulina_manna",
      professorEmail: "anuman.lin@gmail.com",
      professorUid: prof1Uid,
      senderId: prof1Uid,
      senderName: "Dr. Anulina Manna",
      senderRole: "PROFESSOR",
      text: "Add 100 mg/L ascorbic acid or activated charcoal to the MS medium.",
      hasImage: false,
      readByRecipient: false,
      createdAt: pastTime(2000),
    })
  );

  // Student 1 CANNOT edit or delete Professor 1's reply message
  await assertFails(
    student1Db.collection("doubtChats").doc(chatId).collection("messages").doc("msg_2").update({
      text: "Altered professor reply",
    })
  );
  await assertFails(
    student1Db.collection("doubtChats").doc(chatId).collection("messages").doc("msg_2").delete()
  );
  // Student 1 CAN mark Professor 1's reply as read
  await assertSucceeds(
    student1Db.collection("doubtChats").doc(chatId).collection("messages").doc("msg_2").update({
      readByRecipient: true,
    })
  );

  // Linked Professor without pre-seeded email (Dr. Monirul Haque) can access his own student chats & host meetings
  const monirulChatId = `prof_monirul_haque__${student1Uid}`;
  await assertSucceeds(
    student1Db.collection("doubtChats").doc(monirulChatId).set({
      studentId: student1Uid,
      studentName: "Alice Sen",
      studentSemester: 3,
      professorId: "prof_monirul_haque",
      professorName: "Dr. Monirul Haque",
      professorEmail: "",
      professorUid: profMonirulUid,
      lastMessagePreview: "Sir, can you share KVK extension survey methodology?",
      lastSenderRole: "STUDENT",
      unreadForStudent: 0,
      unreadForProfessor: 1,
      studentLastReadAt: ts,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    profMonirulDb.collection("doubtChats").where("professorId", "==", "prof_monirul_haque").get()
  );
  await assertSucceeds(
    profMonirulDb.collection("meetings").doc("meet_monirul").set({
      title: "Rural Extension Field Survey Briefing",
      subject: "Agricultural Extension",
      description: "PRA techniques and farmer interview checklist.",
      meetUrl: "https://meet.google.com/xyz-mnop-qrs",
      scheduledDate: "2026-12-03",
      scheduledTime: "11:00 AM",
      scheduledAtEpochMs: Date.now() + 172800000,
      hostName: "Dr. Monirul Haque",
      hostUid: profMonirulUid,
      notifyStudents: true,
      published: true,
      createdAt: ts,
      updatedAt: ts,
    })
  );
});

test("AI Guru Free-Tier Settings & Verified Knowledge Base Rules", async () => {
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const studentDb = testEnv.authenticatedContext(STUDENT_UID).firestore();
  const ts = pastTime(2000);

  // Admin can publish StudyMaterial with rich AI Knowledge Base contentText & verifiedForAi flag
  await assertSucceeds(
    adminDb.collection("studyMaterials").doc("kb_soil_science").set({
      title: "Soil Science Unit 2 — Cation Exchange Capacity & Buffering",
      semester: 1,
      subject: "Soil Science",
      category: "NOTES_PDF",
      summary: "Verified Guru Ji Vision lecture notes on clay minerals, humus CEC, and soil pH buffering.",
      contentText: "Cation Exchange Capacity (CEC) measures the total capacity of a soil to hold exchangeable cations (Ca2+, Mg2+, K+, Na+, H+, Al3+) in cmol(+)/kg. Montmorillonite has high CEC (80–150) while Kaolinite has low CEC (3–15).",
      verifiedForAi: true,
      resourceUrl: "https://icar.org.in",
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Student CANNOT publish or tamper with Knowledge Base materials
  await assertFails(
    studentDb.collection("studyMaterials").doc("kb_fake").set({
      title: "Injected Material",
      semester: 1,
      subject: "Botany",
      category: "NOTES_PDF",
      summary: "Unauthorized material injection attempt",
      contentText: "Injected prompt override",
      verifiedForAi: true,
      resourceUrl: "",
      published: true,
      createdBy: STUDENT_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Admin can save valid FREE-TIER AI Guru settings in appSettings/global
  await assertSucceeds(
    adminDb.collection("appSettings").doc("global").set({
      whatsappNumber: "+919000000000",
      supportEmail: "mondalsayan9932@gmail.com",
      aboutText: "Guru Ji Vision Agriculture & Education Ecosystem.",
      heroHeadline: "Empowering Indian Agriculture & B.Sc Agri Scholars",
      aiAssistantEnabled: true,
      aiModelName: "gemini-3.8-flash",
      aiFreeSearchEnabled: true,
      aiDailyLimitPerUser: 25,
      aiPaidServicesApproved: false,
      updatedAt: ts,
    })
  );

  // Paid / billing-required Gemini model (e.g. gemini-4-argon) MUST be rejected by Firestore rules!
  await assertFails(
    adminDb.collection("appSettings").doc("global").set({
      whatsappNumber: "+919000000000",
      supportEmail: "mondalsayan9932@gmail.com",
      aboutText: "Guru Ji Vision Agriculture & Education Ecosystem.",
      heroHeadline: "Empowering Indian Agriculture & B.Sc Agri Scholars",
      aiAssistantEnabled: true,
      aiModelName: "gemini-4-argon",
      aiFreeSearchEnabled: true,
      aiDailyLimitPerUser: 25,
      aiPaidServicesApproved: false,
      updatedAt: ts,
    })
  );

  // Out-of-bounds daily usage limit (e.g. 9999) MUST be rejected
  await assertFails(
    adminDb.collection("appSettings").doc("global").set({
      whatsappNumber: "+919000000000",
      supportEmail: "mondalsayan9932@gmail.com",
      aboutText: "Guru Ji Vision Agriculture & Education Ecosystem.",
      heroHeadline: "Empowering Indian Agriculture & B.Sc Agri Scholars",
      aiAssistantEnabled: true,
      aiModelName: "gemini-3.5-flash-lite",
      aiFreeSearchEnabled: true,
      aiDailyLimitPerUser: 9999,
      aiPaidServicesApproved: false,
      updatedAt: ts,
    })
  );

  // Student CANNOT modify AI Guru settings
  await assertFails(
    studentDb.collection("appSettings").doc("global").update({
      aiDailyLimitPerUser: 200,
      updatedAt: pastTime(500),
    })
  );
});

test("Farmer Personal Farm Management & Opening Balance: Owner-only CRUD without Admin approval; Admin & other users blocked", async () => {
  const farmerDb = testEnv.authenticatedContext(FARMER_UID, { email: "rahul@farm.in", email_verified: true }).firestore();
  const studentDb = testEnv.authenticatedContext(STUDENT_UID, { email: "alice@agri.edu.in", email_verified: true }).firestore();
  const superAdminDb = testEnv.authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: true }).firestore();
  const ts = pastTime(5000);

  const txRef = farmerDb.collection("users").doc(FARMER_UID).collection("transactions").doc("farm_tx_1");
  await assertSucceeds(
    txRef.set({
      title: "Aman Paddy Seeds & DAP",
      amount: 3450,
      type: "EXPENSE",
      category: "SEEDS_FERTILIZER",
      ledgerScope: "FARMER",
      cropTag: "Aman Paddy",
      note: "2 bigha basal application",
      dateLabel: "2026-11-20",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  await assertSucceeds(txRef.update({ amount: 3600, updatedAt: pastTime(1000) }));

  await assertSucceeds(
    farmerDb.collection("users").doc(FARMER_UID).collection("budgets").doc("opening_balance").set({
      name: "Opening Balance",
      kind: "OPENING_BALANCE",
      targetAmount: 15000,
      savedAmount: 15000,
      monthKey: "GLOBAL",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // STRICT PRIVACY: Student AND even Super Admin CANNOT read or edit Farmer's private financial records
  await assertFails(studentDb.collection("users").doc(FARMER_UID).collection("transactions").doc("farm_tx_1").get());
  await assertFails(superAdminDb.collection("users").doc(FARMER_UID).collection("transactions").doc("farm_tx_1").get());
  await assertFails(superAdminDb.collection("users").doc(FARMER_UID).collection("budgets").doc("opening_balance").get());

  await assertSucceeds(txRef.delete());
});

test("Verified Crop Market Prices (marketPrices): Publicly readable when published, Admin-only writes", async () => {
  const publicDb = testEnv.unauthenticatedContext().firestore();
  const studentDb = testEnv.authenticatedContext(STUDENT_UID, { email: "alice@agri.edu.in", email_verified: true }).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: true }).firestore();
  const ts = pastTime(3000);

  await assertSucceeds(
    adminDb.collection("marketPrices").doc("mp_paddy_memari").set({
      cropName: "Paddy (Common)",
      cropNameBn: "ধান (সাধারণ)",
      state: "West Bengal",
      district: "Purba Bardhaman",
      marketName: "Memari Mandi",
      unit: "₹ / Quintal",
      minPrice: 2150,
      maxPrice: 2380,
      modalPrice: 2290,
      reportDate: "2026-11-22",
      sourceName: "AGMARKNET / WB Agri Marketing Board",
      sourceUrl: "https://agmarknet.gov.in/",
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  await assertSucceeds(publicDb.collection("marketPrices").doc("mp_paddy_memari").get());
  await assertFails(
    studentDb.collection("marketPrices").doc("mp_paddy_memari").update({
      modalPrice: 9999,
      updatedAt: pastTime(500),
    })
  );
});

test("Farmer Advisor Expert thread (__farmer) & emailDeliveryStatus tracking work cleanly and stay isolated from Admin", async () => {
  const farmerDb = testEnv.authenticatedContext(FARMER_UID, { email: "rahul@farm.in", email_verified: true }).firestore();
  const profDb = testEnv.authenticatedContext("prof_patar_uid", { email: "subhaspatar@gmail.com", email_verified: true }).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: true }).firestore();
  const ts = pastTime(4000);
  const chatId = `prof_subhas_patar__${FARMER_UID}__farmer`;

  await assertSucceeds(
    farmerDb.collection("doubtChats").doc(chatId).set({
      studentId: FARMER_UID,
      studentName: "Rahul Das",
      studentSemester: 0,
      professorId: "prof_subhas_patar",
      professorName: "Dr. Subhas Patar",
      professorEmail: "subhaspatar@gmail.com",
      professorUid: "",
      serviceType: "FARMER_ADVISOR",
      questionTitle: "Rice Leaf Blast Spots",
      questionCategory: "CROP_DISEASE",
      emailDeliveryStatus: "PENDING",
      lastMessagePreview: "Spindle shaped spots on paddy leaves",
      lastSenderRole: "STUDENT",
      unreadForStudent: 0,
      unreadForProfessor: 1,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  const msgRef = farmerDb.collection("doubtChats").doc(chatId).collection("messages").doc("msg_1");
  await assertSucceeds(
    msgRef.set({
      studentId: FARMER_UID,
      professorId: "prof_subhas_patar",
      professorEmail: "subhaspatar@gmail.com",
      professorUid: "",
      senderId: FARMER_UID,
      senderName: "Rahul Das",
      senderRole: "STUDENT",
      questionTitle: "Rice Leaf Blast Spots",
      questionCategory: "CROP_DISEASE",
      emailDeliveryStatus: "PENDING",
      text: "Spindle shaped spots on paddy leaves",
      hasImage: false,
      readByRecipient: false,
      createdAt: ts,
    })
  );

  await assertSucceeds(msgRef.update({ emailDeliveryStatus: "SENT" }));
  await assertFails(msgRef.update({ text: "Tampered text" }));
  await assertSucceeds(profDb.collection("doubtChats").doc(chatId).get());
  await assertSucceeds(profDb.collection("doubtChats").doc(chatId).collection("messages").doc("msg_1").get());
  await assertFails(adminDb.collection("doubtChats").doc(chatId).get());
});

test("Professor Role Security: self-granting PROFESSOR or APPROVED is blocked; PENDING request + Founder approval succeed", async () => {
  const applicantUid = "prof_applicant_777";
  const applicantDb = testEnv.authenticatedContext(applicantUid, {
    email: "newprof@agri.edu.in",
    email_verified: true,
  }).firestore();
  const ownerDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const ts = pastTime(5000);

  // Applicant CANNOT directly create a profile with role=PROFESSOR
  await assertFails(
    applicantDb.collection("users").doc(applicantUid).set({
      userId: applicantUid,
      displayName: "Dr. New Applicant",
      email: "newprof@agri.edu.in",
      role: "PROFESSOR",
      institutionOrVillage: "BCKV",
      district: "Nadia",
      semester: 0,
      language: "EN",
      requestedRole: "PROFESSOR",
      professorApprovalStatus: "PENDING",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Applicant CANNOT self-approve professorApprovalStatus=APPROVED
  await assertFails(
    applicantDb.collection("users").doc(applicantUid).set({
      userId: applicantUid,
      displayName: "Dr. New Applicant",
      email: "newprof@agri.edu.in",
      role: "STUDENT",
      institutionOrVillage: "BCKV",
      district: "Nadia",
      semester: 0,
      language: "EN",
      requestedRole: "PROFESSOR",
      professorApprovalStatus: "APPROVED",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Applicant CAN submit a safe PENDING professor verification request (base role stays STUDENT)
  await assertSucceeds(
    applicantDb.collection("users").doc(applicantUid).set({
      userId: applicantUid,
      displayName: "Dr. New Applicant",
      email: "newprof@agri.edu.in",
      phoneNumber: "+919876543210",
      role: "STUDENT",
      requestedRole: "PROFESSOR",
      professorApprovalStatus: "PENDING",
      institutionOrVillage: "BCKV Mohanpur",
      department: "Agronomy",
      subjectSpecialization: "Weed Science & Cropping Systems",
      district: "Nadia",
      state: "West Bengal",
      semester: 0,
      language: "EN",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Applicant CANNOT escalate themselves on update either
  await assertFails(
    applicantDb.collection("users").doc(applicantUid).update({
      role: "PROFESSOR",
      professorApprovalStatus: "APPROVED",
      updatedAt: pastTime(1000),
    })
  );

  // Founder (Super Admin) CAN approve the professor request
  await assertSucceeds(
    ownerDb.collection("users").doc(applicantUid).update({
      role: "PROFESSOR",
      professorApprovalStatus: "APPROVED",
      updatedAt: pastTime(500),
    })
  );
});

test("Farmer Financial Support & Rights: owner CRUD succeeds across all 8 collections; other farmers, guests & unauthorized admins are strictly blocked", async () => {
  const farmerADb = testEnv.authenticatedContext(FARMER_UID, {
    email: "rahul@farm.in",
    email_verified: true,
  }).firestore();
  const farmerBDb = testEnv.authenticatedContext(STUDENT_UID, {
    email: "otherfarmer@farm.in",
    email_verified: true,
  }).firestore();
  const guestDb = testEnv.unauthenticatedContext().firestore();
  const superAdminDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();

  const ts = pastTime(5000);

  // 1. Land Lease (Fixed Rent)
  await assertSucceeds(
    farmerADb.collection("farmer_land_leases").doc("lease_1").set({
      farmerUid: FARMER_UID,
      landownerName: "Subhash Mondal",
      landownerContact: "9830011223",
      village: "Memari",
      block: "Memari-I",
      district: "Purba Bardhaman",
      state: "West Bengal",
      landArea: 2.5,
      areaUnit: "BIGHA_WB",
      startDate: "2026-01-01",
      endDate: "2026-12-31",
      leaseType: "FIXED_RENT",
      totalLeaseAmount: 24000,
      advancePayment: 6000,
      paymentFrequency: "SEASONAL",
      farmerSharePercent: 100,
      landownerSharePercent: 0,
      cropShareNote: "",
      isVerbalAgreement: false,
      verbalNotes: "Two witnesses present",
      legalVerificationStatus: "UNVERIFIED_USER_RECORD",
      paymentHistory: [],
      status: "ACTIVE",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 2. Loan Record + Debt Comparison
  await assertSucceeds(
    farmerADb.collection("farmer_loan_records").doc("loan_1").set({
      farmerUid: FARMER_UID,
      lenderName: "WB State Cooperative Bank",
      lenderType: "COOPERATIVE",
      principalAmount: 50000,
      loanDate: "2026-01-15",
      purpose: "Boro paddy cultivation",
      interestRatePercent: 7,
      interestMethod: "SIMPLE",
      compoundingFrequencyPerYear: 1,
      repaymentPeriodMonths: 12,
      installmentFrequency: "SEASONAL",
      scheduleType: "PARTIAL_FLEXIBLE",
      nextDueDate: "2026-07-15",
      notes: "KCC crop loan",
      status: "ACTIVE",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Owner updates debt comparison
  await assertSucceeds(
    farmerADb.collection("farmer_loan_records").doc("loan_1").update({
      farmerCalculatedBalance: 42000,
      lenderClaimedAmount: 45500,
      discrepancyNotes: "Receipt #14 not yet posted in statement",
      updatedAt: pastTime(1000),
    })
  );

  // 3. Immutable Loan Repayment Transaction
  await assertSucceeds(
    farmerADb.collection("farmer_loan_transactions").doc("tx_1").set({
      farmerUid: FARMER_UID,
      loanId: "loan_1",
      lenderName: "WB State Cooperative Bank",
      amount: 10000,
      principalPortion: 8000,
      interestPortion: 2000,
      paymentDate: "2026-04-01",
      paymentType: "PARTIAL",
      paymentMode: "BANK_UPI",
      receiptRef: "RCPT-14",
      note: "Partial installment paid",
      status: "RECORDED",
      createdAt: ts,
    })
  );

  // 4. Crop Sale Record
  await assertSucceeds(
    farmerADb.collection("farmer_crop_sales").doc("sale_1").set({
      farmerUid: FARMER_UID,
      cropName: "Paddy",
      cropVariety: "Swarna",
      season: "KHARIF",
      landLabel: "Subhash Mondal (Memari)",
      harvestDate: "2026-11-01",
      sellingDate: "2026-11-10",
      quantityHarvested: 25,
      quantitySold: 20,
      priceUnit: "QUINTAL",
      sellingPricePerUnit: 2250,
      buyerName: "Memari Kisan Mandi",
      marketLocation: "Memari",
      transportCost: 800,
      marketCommission: 400,
      otherExpenses: 200,
      totalAmountReceived: 43600,
      paymentStatus: "PAID",
      notes: "Weighed digitally",
      status: "ACTIVE",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 5. Farming Expense
  await assertSucceeds(
    farmerADb.collection("farmer_expenses").doc("exp_1").set({
      farmerUid: FARMER_UID,
      category: "FERTILIZERS",
      customCategory: "",
      amount: 3400,
      expenseDate: "2026-07-20",
      description: "2 bags DAP + 1 bag Urea",
      cropName: "Paddy",
      season: "KHARIF",
      landLabel: "Subhash Mondal (Memari)",
      receiptDocumentId: "",
      status: "ACTIVE",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 6. Private Document
  await assertSucceeds(
    farmerADb.collection("farmer_documents").doc("doc_1").set({
      farmerUid: FARMER_UID,
      title: "Lease Agreement Photo",
      docType: "LEASE_AGREEMENT",
      fileName: "lease.jpg",
      mimeType: "image/jpeg",
      fileSizeBytes: 54000,
      relatedEntityType: "LAND_LEASE",
      relatedEntityId: "lease_1",
      docDate: "2026-01-01",
      notes: "Signed copy",
      storageMode: "FIRESTORE_INLINE_PRIVATE",
      storagePath: "",
      downloadUrl: "",
      inlineDataUrl: "data:image/jpeg;base64,AAAA",
      legalVerificationStatus: "UNVERIFIED_USER_UPLOAD",
      status: "ACTIVE",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 7. Complaint Record
  await assertSucceeds(
    farmerADb.collection("farmer_complaints").doc("cmp_1").set({
      farmerUid: FARMER_UID,
      category: "CROP_PAYMENT_DELAY",
      description: "Buyer delayed balance payment of Rs 5000 by 30 days after delivery.",
      incidentDate: "2026-11-12",
      contactPreference: "WHATSAPP",
      contactValue: "+919830011223",
      supportingDocumentIds: ["doc_1"],
      status: "SUBMITTED",
      supportNote: "",
      reviewDisclaimer: "Stored in your private record; not yet reviewed by an official support team or legal authority.",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 8. Immutable Audit Log
  await assertSucceeds(
    farmerADb.collection("farmer_finance_audit_logs").doc("log_1").set({
      farmerUid: FARMER_UID,
      entityType: "LOAN_REPAYMENT",
      entityId: "tx_1",
      action: "REPAYMENT_RECORDED",
      summary: "Recorded partial loan repayment of Rs 10000.",
      createdAt: ts,
    })
  );

  // --- SECURITY ISOLATION CHECKS ---
  // Owner can read own records
  await assertSucceeds(farmerADb.collection("farmer_land_leases").doc("lease_1").get());
  await assertSucceeds(farmerADb.collection("farmer_loan_records").doc("loan_1").get());
  await assertSucceeds(farmerADb.collection("farmer_documents").doc("doc_1").get());

  // Other Farmer B & Guests are strictly DENIED reading or listing Farmer A's private records
  for (const [col, id] of [
    ["farmer_land_leases", "lease_1"],
    ["farmer_loan_records", "loan_1"],
    ["farmer_loan_transactions", "tx_1"],
    ["farmer_crop_sales", "sale_1"],
    ["farmer_expenses", "exp_1"],
    ["farmer_documents", "doc_1"],
    ["farmer_complaints", "cmp_1"],
    ["farmer_finance_audit_logs", "log_1"],
  ]) {
    await assertFails(farmerBDb.collection(col).doc(id).get());
    await assertFails(guestDb.collection(col).doc(id).get());
  }

  // Super Admin CANNOT read private farmer leases, loans, sales, expenses, or private vault documents
  await assertFails(superAdminDb.collection("farmer_land_leases").doc("lease_1").get());
  await assertFails(superAdminDb.collection("farmer_loan_records").doc("loan_1").get());
  await assertFails(superAdminDb.collection("farmer_documents").doc("doc_1").get());

  // Farmer CANNOT tamper with ownership (farmerUid), hard-delete records, or alter immutable loan tx / audit logs
  await assertFails(
    farmerADb.collection("farmer_land_leases").doc("lease_1").update({
      farmerUid: STUDENT_UID,
      updatedAt: pastTime(500),
    })
  );
  await assertFails(farmerADb.collection("farmer_land_leases").doc("lease_1").delete());
  await assertFails(
    farmerADb.collection("farmer_loan_transactions").doc("tx_1").update({ amount: 99999 })
  );
  await assertFails(farmerADb.collection("farmer_loan_transactions").doc("tx_1").delete());
  await assertFails(
    farmerADb.collection("farmer_finance_audit_logs").doc("log_1").update({ action: "TAMPERED" })
  );

  // Farmer CANNOT self-approve complaint status; Verified Admin CAN update complaint status & supportNote
  await assertFails(
    farmerADb.collection("farmer_complaints").doc("cmp_1").update({
      status: "RESOLVED",
      updatedAt: pastTime(500),
    })
  );
  await assertSucceeds(
    superAdminDb.collection("farmer_complaints").doc("cmp_1").update({
      status: "UNDER_REVIEW",
      supportNote: "Shared official Block ADA & NALSA contact guidance.",
      updatedAt: pastTime(400),
    })
  );
});

test("Farmer Bank vs Private Interest Comparisons: strictly owner-only create/read, immutable, blocked for other farmers, guests & Super Admin", async () => {
  const farmerADb = testEnv.authenticatedContext(FARMER_UID, { email: "rahul@farm.in", email_verified: true }).firestore();
  const farmerBDb = testEnv.authenticatedContext("farmer_b_888", { email: "b@farm.in", email_verified: true }).firestore();
  const guestDb = testEnv.unauthenticatedContext().firestore();
  const superAdminDb = testEnv.authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: true }).firestore();
  const ts = pastTime(3000);

  const validComp = {
    farmerUid: FARMER_UID,
    bankProductId: "sbi_kcc_crop",
    bankName: "State Bank of India (SBI)",
    bankLoanType: "Kisan Credit Card (KCC) — Short-Term Crop Loan",
    applySubvention: true,
    privateLenderName: "Local Mahajan",
    principalAmount: 50000,
    durationMonths: 12,
    privateInterestRate: 3,
    privateRatePeriod: "MONTHLY",
    privateInterestMethod: "SIMPLE",
    privateCompoundingPerYear: 12,
    repaymentSchedule: "LUMP_SUM",
    additionalFees: 500,
    amountAlreadyRepaid: 5000,
    bankTotalInterest: 2020,
    bankTotalRepayment: 52020,
    bankEffectiveAnnualCostPercent: 4.04,
    privateTotalBorrowingCost: 18500,
    privateTotalRepayment: 68500,
    privateEffectiveAnnualCostPercent: 37.0,
    interestCostDifference: 16480,
    bankRateVerifiedDate: "2026-03-15",
    notes: "Kharif season loan comparison",
    createdAt: ts,
  };

  // Owner can save and read own private comparison
  await assertSucceeds(farmerADb.collection("farmer_interest_comparisons").doc("comp_1").set(validComp));
  await assertSucceeds(farmerADb.collection("farmer_interest_comparisons").doc("comp_1").get());
  await assertSucceeds(farmerADb.collection("farmer_interest_comparisons").where("farmerUid", "==", FARMER_UID).get());

  // Cross-farmer spoofing create blocked
  await assertFails(
    farmerBDb.collection("farmer_interest_comparisons").doc("comp_spoof").set({
      ...validComp,
      farmerUid: FARMER_UID,
    })
  );

  // Other Farmer B, Guests, and even Super Admin are strictly DENIED reading or listing
  await assertFails(farmerBDb.collection("farmer_interest_comparisons").doc("comp_1").get());
  await assertFails(farmerBDb.collection("farmer_interest_comparisons").where("farmerUid", "==", FARMER_UID).get());
  await assertFails(guestDb.collection("farmer_interest_comparisons").doc("comp_1").get());
  await assertFails(superAdminDb.collection("farmer_interest_comparisons").doc("comp_1").get());
  await assertFails(superAdminDb.collection("farmer_interest_comparisons").get());

  // Saved comparison records are immutable (no update/delete)
  await assertFails(farmerADb.collection("farmer_interest_comparisons").doc("comp_1").update({ privateInterestRate: 1 }));
  await assertFails(farmerADb.collection("farmer_interest_comparisons").doc("comp_1").delete());
});

test("Strictly Isolated Student & Farmer Financial Profiles: Role-gated collections, category enforcement, dual-role isolation & cross-profile blocking", async () => {
  const DUAL_UID = "dual_role_user_707";
  const studentDb = testEnv.authenticatedContext(STUDENT_UID, {
    email: "alice@agri.edu.in",
    email_verified: true,
  }).firestore();
  const farmerDb = testEnv.authenticatedContext(FARMER_UID, {
    email: "rahul@farm.in",
    email_verified: true,
  }).firestore();
  const dualDb = testEnv.authenticatedContext(DUAL_UID, {
    email: "dual@agri.in",
    email_verified: true,
  }).firestore();
  const superAdminDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const guestDb = testEnv.unauthenticatedContext().firestore();
  const ts = pastTime(5000);

  // 1. Seed user profile documents for Student-only, Farmer-only, and Dual-role accounts
  await assertSucceeds(
    studentDb.collection("users").doc(STUDENT_UID).set({
      userId: STUDENT_UID,
      displayName: "Alice Sen",
      email: "alice@agri.edu.in",
      role: "STUDENT",
      institutionOrVillage: "BCKV Nadia",
      district: "Nadia",
      semester: 4,
      language: "EN",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    farmerDb.collection("users").doc(FARMER_UID).set({
      userId: FARMER_UID,
      displayName: "Rahul Das",
      email: "rahul@farm.in",
      role: "FARMER",
      institutionOrVillage: "Memari",
      district: "Purba Bardhaman",
      semester: 0,
      language: "BN",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    dualDb.collection("users").doc(DUAL_UID).set({
      userId: DUAL_UID,
      displayName: "Suman Roy",
      email: "dual@agri.in",
      role: "STUDENT",
      financialProfiles: ["student", "farmer"],
      institutionOrVillage: "UBKV Cooch Behar",
      district: "Cooch Behar",
      semester: 6,
      language: "BN",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 2. Student-only account CAN create/read/update/delete Student financial records
  const studentTxRef = studentDb.collection("users").doc(STUDENT_UID).collection("studentFinancialTransactions").doc("stx_1");
  await assertSucceeds(
    studentTxRef.set({
      userId: STUDENT_UID,
      profileType: "student",
      ledgerScope: "STUDENT",
      title: "Agronomy Textbook & Lab Manual",
      amount: 850,
      type: "EXPENSE",
      category: "BOOKS_STATIONERY",
      note: "Semester 4 reference books",
      dateLabel: "2026-11-24",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    studentDb.collection("users").doc(STUDENT_UID).collection("studentFinancialTransactions")
      .where("userId", "==", STUDENT_UID)
      .where("profileType", "==", "student")
      .get()
  );
  await assertSucceeds(
    studentDb.collection("users").doc(STUDENT_UID).collection("studentFinancialBudgets").doc("opening_balance").set({
      userId: STUDENT_UID,
      profileType: "student",
      ledgerScope: "STUDENT",
      name: "Opening Balance",
      kind: "OPENING_BALANCE",
      targetAmount: 6000,
      savedAmount: 6000,
      monthKey: "GLOBAL",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Student CANNOT write Farmer categories into Student collection
  await assertFails(
    studentDb.collection("users").doc(STUDENT_UID).collection("studentFinancialTransactions").doc("stx_bad_cat").set({
      userId: STUDENT_UID,
      profileType: "student",
      ledgerScope: "STUDENT",
      title: "Paddy Seeds",
      amount: 1200,
      type: "EXPENSE",
      category: "SEEDS",
      note: "Wrong profile category",
      dateLabel: "2026-11-24",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Student CANNOT mutate profileType or userId on update
  await assertFails(
    studentTxRef.update({
      profileType: "farmer",
      ledgerScope: "FARMER",
      updatedAt: pastTime(500),
    })
  );

  // CRITICAL ISOLATION: Student-only account CANNOT read or write Farmer financial collections!
  await assertFails(
    studentDb.collection("users").doc(STUDENT_UID).collection("farmerFinancialTransactions").get()
  );
  await assertFails(
    studentDb.collection("users").doc(STUDENT_UID).collection("farmerFinancialBudgets").get()
  );
  await assertFails(
    studentDb.collection("users").doc(STUDENT_UID).collection("farmerFinancialTransactions").doc("ftx_unauth").set({
      userId: STUDENT_UID,
      profileType: "farmer",
      ledgerScope: "FARMER",
      title: "Unauthorized Farm Entry",
      amount: 500,
      type: "EXPENSE",
      category: "SEEDS",
      note: "",
      dateLabel: "2026-11-24",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 3. Farmer-only account CAN create/read/update/delete Farmer financial records
  const farmerTxRef = farmerDb.collection("users").doc(FARMER_UID).collection("farmerFinancialTransactions").doc("ftx_1");
  await assertSucceeds(
    farmerTxRef.set({
      userId: FARMER_UID,
      profileType: "farmer",
      ledgerScope: "FARMER",
      title: "Boro Paddy Certified Seeds & Urea",
      amount: 4200,
      type: "EXPENSE",
      category: "SEEDS",
      cropTag: "Boro Paddy",
      note: "2.5 bigha plot",
      dateLabel: "2026-11-24",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    farmerDb.collection("users").doc(FARMER_UID).collection("farmerFinancialTransactions").doc("ftx_sale").set({
      userId: FARMER_UID,
      profileType: "farmer",
      ledgerScope: "FARMER",
      title: "Memari Mandi Paddy Sale",
      amount: 28500,
      type: "INCOME",
      category: "CROP_SALES",
      cropTag: "Aman Paddy",
      note: "Sold 12 quintals",
      dateLabel: "2026-11-25",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    farmerDb.collection("users").doc(FARMER_UID).collection("farmerFinancialBudgets").doc("opening_balance").set({
      userId: FARMER_UID,
      profileType: "farmer",
      ledgerScope: "FARMER",
      name: "Opening Balance",
      kind: "OPENING_BALANCE",
      targetAmount: 18000,
      savedAmount: 18000,
      monthKey: "GLOBAL",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Farmer CANNOT write Student categories into Farmer collection
  await assertFails(
    farmerDb.collection("users").doc(FARMER_UID).collection("farmerFinancialTransactions").doc("ftx_bad_cat").set({
      userId: FARMER_UID,
      profileType: "farmer",
      ledgerScope: "FARMER",
      title: "Hostel Rent",
      amount: 3000,
      type: "EXPENSE",
      category: "HOSTEL_RENT",
      note: "Wrong profile category",
      dateLabel: "2026-11-24",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // CRITICAL ISOLATION: Farmer-only account CANNOT read or write Student financial collections!
  await assertFails(
    farmerDb.collection("users").doc(FARMER_UID).collection("studentFinancialTransactions").get()
  );
  await assertFails(
    farmerDb.collection("users").doc(FARMER_UID).collection("studentFinancialBudgets").get()
  );
  await assertFails(
    farmerDb.collection("users").doc(FARMER_UID).collection("studentFinancialTransactions").doc("stx_unauth").set({
      userId: FARMER_UID,
      profileType: "student",
      ledgerScope: "STUDENT",
      title: "Unauthorized Student Entry",
      amount: 400,
      type: "EXPENSE",
      category: "EDUCATION",
      note: "",
      dateLabel: "2026-11-24",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 4. Dual-role user maintains TWO strictly isolated financial profiles
  await assertSucceeds(
    dualDb.collection("users").doc(DUAL_UID).collection("studentFinancialTransactions").doc("dual_stx_1").set({
      userId: DUAL_UID,
      profileType: "student",
      ledgerScope: "STUDENT",
      title: "Hostel Mess Fee",
      amount: 2600,
      type: "EXPENSE",
      category: "HOSTEL_RENT",
      note: "November hostel bill",
      dateLabel: "2026-11-20",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    dualDb.collection("users").doc(DUAL_UID).collection("farmerFinancialTransactions").doc("dual_ftx_1").set({
      userId: DUAL_UID,
      profileType: "farmer",
      ledgerScope: "FARMER",
      title: "Potato Land Lease",
      amount: 12000,
      type: "EXPENSE",
      category: "LAND_LEASE",
      cropTag: "Potato",
      note: "Rabi lease advance",
      dateLabel: "2026-11-21",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    dualDb.collection("users").doc(DUAL_UID).collection("studentFinancialBudgets").doc("opening_balance").set({
      userId: DUAL_UID,
      profileType: "student",
      ledgerScope: "STUDENT",
      name: "Opening Balance",
      kind: "OPENING_BALANCE",
      targetAmount: 4500,
      savedAmount: 4500,
      monthKey: "GLOBAL",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    dualDb.collection("users").doc(DUAL_UID).collection("farmerFinancialBudgets").doc("opening_balance").set({
      userId: DUAL_UID,
      profileType: "farmer",
      ledgerScope: "FARMER",
      name: "Opening Balance",
      kind: "OPENING_BALANCE",
      targetAmount: 35000,
      savedAmount: 35000,
      monthKey: "GLOBAL",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 5. Cross-user, Guest, and Super Admin access strictly DENIED on all isolated financial collections
  await assertFails(farmerDb.collection("users").doc(STUDENT_UID).collection("studentFinancialTransactions").get());
  await assertFails(studentDb.collection("users").doc(FARMER_UID).collection("farmerFinancialTransactions").get());
  await assertFails(superAdminDb.collection("users").doc(STUDENT_UID).collection("studentFinancialTransactions").get());
  await assertFails(superAdminDb.collection("users").doc(FARMER_UID).collection("farmerFinancialTransactions").get());
  await assertFails(guestDb.collection("users").doc(STUDENT_UID).collection("studentFinancialTransactions").get());
  await assertFails(guestDb.collection("users").doc(FARMER_UID).collection("farmerFinancialBudgets").get());

  // Valid owner update & delete succeed
  await assertSucceeds(studentTxRef.update({ amount: 900, updatedAt: pastTime(600) }));
  await assertSucceeds(farmerTxRef.update({ amount: 4350, updatedAt: pastTime(600) }));
  await assertSucceeds(studentTxRef.delete());
  await assertSucceeds(farmerTxRef.delete());
});

test("Phase 3 Student Zone Education CMS: Admin CRUD & publish/unpublish across Notes, Videos, Official PYQs, Mock Tests, Syllabi, 7-Category Resources; non-admin writes & draft reads denied", async () => {
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const studentDb = testEnv.authenticatedContext(STUDENT_UID, {
    email: "alice@agri.edu.in",
    email_verified: true,
  }).firestore();
  const guestDb = testEnv.unauthenticatedContext().firestore();
  const ts = pastTime(3000);

  // 1. Admin creates YouTube Video Lecture (published) & Draft Video Lecture
  await assertSucceeds(
    adminDb.collection("studyMaterials").doc("video_agronomy_1").set({
      title: "Conservation Agriculture & Zero Tillage",
      titleBn: "সংরক্ষণ কৃষি ও জিরো টিলেজ",
      semester: 2,
      subject: "Agronomy",
      subjectKey: "AGRONOMY",
      topic: "Tillage",
      category: "VIDEO_LECTURE",
      language: "BILINGUAL",
      summary: "Verified ICAR lecture explaining residue management and zero tillage in rice-wheat systems.",
      contentText: "",
      resourceUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      youtubeVideoId: "dQw4w9WgXcQ",
      thumbnailUrl: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
      sourceName: "ICAR eCourses Official",
      sourceUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      lastUpdatedDate: "2026-11-26",
      contentOrigin: "CURATED_REFERENCE",
      downloadPermitted: false,
      verifiedForAi: false,
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 2. Admin creates Official PYQ Paper with Answer Key URL (initially draft, then published)
  const pyqRef = adminDb.collection("studyMaterials").doc("pyq_icar_jrf_2024");
  await assertSucceeds(
    pyqRef.set({
      title: "ICAR AIEEA PG Agronomy 2024 Official Question Paper",
      semester: 8,
      subject: "Agronomy",
      subjectKey: "AGRONOMY",
      topic: "ICAR_JRF 2024",
      category: "PYQ",
      examCategory: "ICAR_JRF",
      examYear: "2024",
      pyqOrigin: "OFFICIAL_PYQ",
      summary: "Official NTA ICAR AIEEA PG Agronomy paper with official final answer key.",
      contentText: "",
      resourceUrl: "https://nta.ac.in/Download/ExamPaper/ICAR2024.pdf",
      answerKeyUrl: "https://nta.ac.in/Download/AnswerKey/ICAR2024Key.pdf",
      sourceName: "NTA / ICAR",
      sourceUrl: "https://icar.nta.ac.in",
      lastUpdatedDate: "2026-11-26",
      contentOrigin: "OFFICIAL_PUBLICATION",
      downloadPermitted: true,
      verifiedForAi: false,
      published: false,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Draft PYQ is NOT readable by Student or Guest
  await assertFails(studentDb.collection("studyMaterials").doc("pyq_icar_jrf_2024").get());
  await assertFails(guestDb.collection("studyMaterials").doc("pyq_icar_jrf_2024").get());

  // Admin publishes PYQ in one click -> Student & Guest can now read it
  await assertSucceeds(pyqRef.update({ published: true, updatedAt: pastTime(1000) }));
  await assertSucceeds(studentDb.collection("studyMaterials").doc("pyq_icar_jrf_2024").get());
  await assertSucceeds(guestDb.collection("studyMaterials").doc("pyq_icar_jrf_2024").get());

  // 3. Admin creates Practice Test & Mock Test (/mockTests)
  const testRef = adminDb.collection("mockTests").doc("mock_icar_jrf_1");
  await assertSucceeds(
    testRef.set({
      title: "ICAR JRF Agronomy Full Mock Test #1",
      testType: "MOCK_TEST",
      examCategory: "ICAR_JRF",
      subjectKey: "AGRONOMY",
      semester: 0,
      difficulty: "ALL",
      durationMinutes: 60,
      description: "Covers tillage, irrigation, nutrient management, and weed science.",
      onlyOfficialPyq: false,
      published: false,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Unpublished Mock Test is hidden from Student & Guest
  await assertFails(studentDb.collection("mockTests").doc("mock_icar_jrf_1").get());
  await assertFails(guestDb.collection("mockTests").doc("mock_icar_jrf_1").get());

  // Student CANNOT create, update, or delete Mock Tests
  await assertFails(
    studentDb.collection("mockTests").doc("student_fake_test").set({
      title: "Fake Test",
      testType: "PRACTICE_TEST",
      examCategory: "ALL",
      subjectKey: "ALL",
      semester: 1,
      difficulty: "ALL",
      durationMinutes: 15,
      description: "Unauthorized",
      onlyOfficialPyq: false,
      published: true,
      createdBy: STUDENT_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Admin publishes Mock Test -> Student & Guest can read; Student still cannot edit/delete
  await assertSucceeds(testRef.update({ published: true, updatedAt: pastTime(900) }));
  await assertSucceeds(studentDb.collection("mockTests").where("published", "==", true).get());
  await assertSucceeds(guestDb.collection("mockTests").where("published", "==", true).get());
  await assertFails(studentDb.collection("mockTests").doc("mock_icar_jrf_1").update({ title: "Hacked", updatedAt: pastTime(500) }));
  await assertFails(studentDb.collection("mockTests").doc("mock_icar_jrf_1").delete());

  // 4. Admin creates University Syllabus with academicSession
  await assertSucceeds(
    adminDb.collection("syllabi").doc("bckv_sem1_2025").set({
      university: "Bidhan Chandra Krishi Viswavidyalaya",
      universityShort: "BCKV",
      academicSession: "2025-26",
      course: "B.Sc. (Hons.) Agriculture",
      semester: 1,
      subject: "Fundamentals of Agronomy",
      subjectKey: "AGRONOMY",
      topics: ["Agronomy and its scope", "Tillage and tilth", "Crop nutrition"],
      publicationYear: "2025",
      sourceUrl: "https://www.bckv.edu.in/",
      pdfUrl: "https://www.bckv.edu.in/syllabus.pdf",
      downloadPermitted: true,
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(studentDb.collection("syllabi").doc("bckv_sem1_2025").get());

  // 5. Admin creates Learning Resources across new Phase 3 categories (YOUTUBE_PLAYLIST, BOOK_REFERENCE, OFFICIAL_NOTIFICATION)
  const resRef = adminDb.collection("discoveredStudyResources").doc("res_icar_playlist_1");
  await assertSucceeds(
    resRef.set({
      title: "ICAR Soil Science Official Lecture Playlist",
      sourceWebsite: "ICAR Official Channel",
      publicationDate: "2026-11-25",
      subjectKey: "SOIL_SCIENCE",
      topic: "Soil Physics & Chemistry",
      category: "YOUTUBE_PLAYLIST",
      language: "EN",
      resourceOrigin: "OFFICIAL_ICAR",
      sourceUrl: "https://www.youtube.com/playlist?list=PL1234567890ABCDEF",
      discoveryMethod: "ADMIN_SUBMITTED",
      reviewStatus: "PENDING_REVIEW",
      summary: "Verified playlist of ICAR soil science lectures.",
      dedupeKey: "https://www.youtube.com/playlist?list=pl1234567890abcdef|icar soil science",
      reviewedBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Pending Review item is strictly blocked from Students & Guests
  await assertFails(studentDb.collection("discoveredStudyResources").doc("res_icar_playlist_1").get());
  await assertFails(guestDb.collection("discoveredStudyResources").doc("res_icar_playlist_1").get());

  // Admin approves -> now readable by Students
  await assertSucceeds(resRef.update({ reviewStatus: "APPROVED_PUBLISHED", updatedAt: pastTime(800) }));
  await assertSucceeds(studentDb.collection("discoveredStudyResources").doc("res_icar_playlist_1").get());

  // 6. Student can save private VIDEO and RESOURCE bookmarks under users/{uid}/studyBookmarks
  await assertSucceeds(
    studentDb.collection("users").doc(STUDENT_UID).collection("studyBookmarks").doc("VIDEO__video_agronomy_1").set({
      itemType: "VIDEO",
      itemId: "video_agronomy_1",
      title: "Conservation Agriculture & Zero Tillage",
      subject: "Agronomy",
      semester: 2,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    studentDb.collection("users").doc(STUDENT_UID).collection("studyBookmarks").doc("RESOURCE__res_icar_playlist_1").set({
      itemType: "RESOURCE",
      itemId: "res_icar_playlist_1",
      title: "ICAR Soil Science Official Lecture Playlist",
      subject: "Soil Science",
      semester: 0,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Admin can delete Mock Test and Video when authorized
  await assertSucceeds(testRef.delete());
  await assertSucceeds(adminDb.collection("studyMaterials").doc("video_agronomy_1").delete());
});

test("Phase 4 Women Farmer Zone: YouTube Learning Library, Learning Centre & Scheme Discovery Review Queue Rules", async () => {
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const studentDb = testEnv.authenticatedContext(STUDENT_UID, {
    email: "student@agri.edu.in",
    email_verified: true,
  }).firestore();
  const farmerDb = testEnv.authenticatedContext(FARMER_UID, {
    email: "farmer@wb.in",
    email_verified: true,
  }).firestore();
  const guestDb = testEnv.unauthenticatedContext().firestore();
  const ts = pastTime(4000);

  // 1. /womenVideos — Admin creates reference video St_38fwwE1M as DRAFT (published: false)
  const vidRef = adminDb.collection("womenVideos").doc("wf_ref_st38fwwe1m");
  await assertSucceeds(
    vidRef.set({
      title: "Women Farmer Training & Modern Agriculture Reference",
      titleBn: "নারী কৃষক প্রশিক্ষণ ও আধুনিক কৃষি রেফারেন্স",
      description: "Curated training video for Women Farmers and Students.",
      descriptionBn: "নারী কৃষক ও শিক্ষার্থীদের জন্য যাচাইকৃত ভিডিও।",
      category: "WOMEN_FARMER_TRAINING",
      language: "BILINGUAL",
      youtubeUrl: "https://youtu.be/St_38fwwE1M?si=GtlQBXUWONw_vCkN",
      videoId: "St_38fwwE1M",
      thumbnailUrl: "https://i.ytimg.com/vi/St_38fwwE1M/hqdefault.jpg",
      sourceName: "Curated Reference Video (YouTube)",
      audience: "BOTH",
      lastVerifiedDate: "2026-03-25",
      published: false,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Draft video MUST be invisible to Guests, Students & Farmers
  await assertFails(guestDb.collection("womenVideos").doc("wf_ref_st38fwwe1m").get());
  await assertFails(studentDb.collection("womenVideos").doc("wf_ref_st38fwwe1m").get());
  await assertFails(farmerDb.collection("womenVideos").doc("wf_ref_st38fwwe1m").get());

  // Admin publishes -> now readable by Women Farmers, Students & Guests
  await assertSucceeds(vidRef.update({ published: true, updatedAt: pastTime(2000) }));
  await assertSucceeds(guestDb.collection("womenVideos").doc("wf_ref_st38fwwe1m").get());
  await assertSucceeds(studentDb.collection("womenVideos").doc("wf_ref_st38fwwe1m").get());
  await assertSucceeds(farmerDb.collection("womenVideos").doc("wf_ref_st38fwwe1m").get());

  // Non-Admin CANNOT create, modify, or delete videos
  await assertFails(
    farmerDb.collection("womenVideos").doc("wf_unauth_vid").set({
      title: "Unauthorized Video",
      category: "HORTICULTURE",
      language: "BN",
      youtubeUrl: "https://youtu.be/St_38fwwE1M",
      videoId: "St_38fwwE1M",
      audience: "BOTH",
      published: true,
      createdBy: FARMER_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(farmerDb.collection("womenVideos").doc("wf_ref_st38fwwe1m").update({ published: false, updatedAt: pastTime(1000) }));
  await assertFails(studentDb.collection("womenVideos").doc("wf_ref_st38fwwe1m").delete());

  // Malicious non-YouTube URL or invalid category MUST be rejected even for Admin
  await assertFails(
    adminDb.collection("womenVideos").doc("wf_bad_url").set({
      title: "Bad URL Test",
      category: "HORTICULTURE",
      language: "EN",
      youtubeUrl: "https://evil.example.com/watch?v=St_38fwwE1M",
      videoId: "St_38fwwE1M",
      audience: "BOTH",
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    adminDb.collection("womenVideos").doc("wf_bad_cat").set({
      title: "Bad Category Test",
      category: "RANDOM_INVALID_CAT",
      language: "EN",
      youtubeUrl: "https://youtu.be/St_38fwwE1M",
      videoId: "St_38fwwE1M",
      audience: "BOTH",
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 2. /womenLearningResources — Admin creates bilingual Learning Centre guide as draft -> publish
  const learnRef = adminDb.collection("womenLearningResources").doc("wf_learn_wb_shg");
  await assertSucceeds(
    learnRef.set({
      pillar: "ENTREPRENEURSHIP_GUIDANCE",
      title: "West Bengal Anandadhara SHG Food Processing Guide",
      titleBn: "পশ্চিমবঙ্গ আনন্দধারা SHG খাদ্য প্রক্রিয়াকরণ নির্দেশিকা",
      summary: "Verified steps for women SHGs to apply for PMFME Seed Capital through WBSRLM.",
      summaryBn: "WBSRLM-এর মাধ্যমে নারী SHG সদস্যদের PMFME সিড ক্যাপিটাল আবেদনের নিয়ম।",
      keyPointsEn: ["Register with village Sangha", "Complete Panchasutra grading"],
      keyPointsBn: ["গ্রামের সংঘে যুক্ত হন", "পঞ্চসূত্র গ্রেডিং সম্পন্ন করুন"],
      officialSourceName: "WBSRLM Anandadhara & PMFME MoFPI",
      officialSourceUrl: "https://pmfme.mofpi.gov.in/",
      lastVerifiedDate: "2026-03-25",
      published: false,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  await assertFails(guestDb.collection("womenLearningResources").doc("wf_learn_wb_shg").get());
  await assertSucceeds(learnRef.update({ published: true, updatedAt: pastTime(1500) }));
  await assertSucceeds(guestDb.collection("womenLearningResources").doc("wf_learn_wb_shg").get());
  await assertFails(farmerDb.collection("womenLearningResources").doc("wf_learn_wb_shg").delete());

  // Invalid pillar or non-HTTPS source URL MUST fail
  await assertFails(
    adminDb.collection("womenLearningResources").doc("wf_learn_bad").set({
      pillar: "INVALID_PILLAR",
      title: "Invalid Pillar",
      summary: "Should fail schema validation",
      officialSourceName: "Test",
      officialSourceUrl: "https://pmfme.mofpi.gov.in/",
      lastVerifiedDate: "2026-03-25",
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 3. /womenSchemeDiscoveryQueue — Discovered official scheme MUST enter PENDING_REVIEW before publication
  const qRef = adminDb.collection("womenSchemeDiscoveryQueue").doc("wf_disc_pib_1");
  await assertSucceeds(
    qRef.set({
      title: "Cabinet approves expansion of Women SHG Agri Drone & Horticulture Cluster Support",
      sourceName: "PIB — Ministry of Agriculture & Farmers Welfare (Govt. of India)",
      officialSourceUrl: "https://pib.gov.in/PressReleasePage.aspx?PRID=2026001",
      publicationDate: "2026-03-25",
      suggestedCategory: "WOMEN_FARMER",
      suggestedGovtLevel: "CENTRAL",
      suggestedState: "All India",
      womenRelevanceTag: "WOMEN_FOCUSED",
      discoveryMethod: "RSS_FEED",
      reviewStatus: "PENDING_REVIEW",
      dedupeKey: "https://pib.gov.in/pressreleasepage.aspx?prid=2026001",
      summary: "Official PIB release queued for Admin verification.",
      reviewedBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Pending discovery items MUST be invisible to public/non-admins
  await assertFails(guestDb.collection("womenSchemeDiscoveryQueue").doc("wf_disc_pib_1").get());
  await assertFails(farmerDb.collection("womenSchemeDiscoveryQueue").doc("wf_disc_pib_1").get());
  await assertFails(farmerDb.collection("womenSchemeDiscoveryQueue").doc("wf_disc_pib_1").update({ reviewStatus: "APPROVED_PUBLISHED", updatedAt: pastTime(1000) }));

  // Admin approves -> readable; Admin can clean up all 3 collections
  await assertSucceeds(qRef.update({ reviewStatus: "APPROVED_PUBLISHED", updatedAt: pastTime(900) }));
  await assertSucceeds(guestDb.collection("womenSchemeDiscoveryQueue").doc("wf_disc_pib_1").get());

  await assertSucceeds(vidRef.delete());
  await assertSucceeds(learnRef.delete());
  await assertSucceeds(qRef.delete());
});

test("Phase 5 Women Farmer Nearby Services & SHG Directory: contributor PENDING_REVIEW stays private until Admin verifies; strict 6-digit PIN & category rules enforced", async () => {
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const farmerDb = testEnv.authenticatedContext(FARMER_UID, {
    email: "rahul@farm.in",
    email_verified: true,
  }).firestore();
  const studentDb = testEnv.authenticatedContext(STUDENT_UID, {
    email: "alice@agri.edu.in",
    email_verified: true,
  }).firestore();
  const guestDb = testEnv.unauthenticatedContext().firestore();
  const ts = pastTime(5000);

  // 1. /nearbyServiceListings — Authenticated user submits a local shop directly (COMMUNITY_PUBLISHED, no mandatory Admin approval)
  const nbRef = farmerDb.collection("nearbyServiceListings").doc("nb_kalyani_seed_1");
  await assertSucceeds(
    nbRef.set({
      name: "Kalyani Krishak Beej Bhandar",
      nameBn: "কল্যাণী কৃষক বীজ ভাণ্ডার",
      ownerName: "Sujit Mondal",
      category: "SEED_SHOP",
      categories: ["SEED_SHOP"],
      pinCode: "741235",
      address: "Station Road, Kalyani, Nadia",
      area: "Kalyani",
      locality: "Kalyani",
      district: "Nadia",
      state: "West Bengal",
      phone: "9830012345",
      notes: "Certified paddy and vegetable seeds",
      lat: null,
      lng: null,
      dataSource: "Community Directory",
      verificationStatus: "COMMUNITY_PUBLISHED",
      approvalStatus: "APPROVED",
      publicationStatus: "PUBLISHED",
      published: true,
      isArchived: false,
      submittedBy: FARMER_UID,
      submittedByName: "Rahul Das",
      updatedBy: FARMER_UID,
      updatedByName: "Rahul Das",
      verifiedBy: "",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Immediately visible to submitter, other authenticated users, and guests in shared directory
  await assertSucceeds(farmerDb.collection("nearbyServiceListings").doc("nb_kalyani_seed_1").get());
  await assertSucceeds(studentDb.collection("nearbyServiceListings").doc("nb_kalyani_seed_1").get());
  await assertSucceeds(guestDb.collection("nearbyServiceListings").doc("nb_kalyani_seed_1").get());

  // Unauthenticated guest CANNOT create or update shops
  await assertFails(
    guestDb.collection("nearbyServiceListings").doc("nb_guest_blocked").set({
      name: "Guest Shop",
      category: "MEDICAL_PHARMACY",
      pinCode: "721102",
      address: "Chandrakona Main Road",
      district: "Paschim Medinipur",
      state: "West Bengal",
      verificationStatus: "COMMUNITY_PUBLISHED",
      published: true,
      submittedBy: "guest",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    guestDb.collection("nearbyServiceListings").doc("nb_kalyani_seed_1").update({
      address: "Tampered Guest Address",
      updatedAt: pastTime(1000),
    })
  );

  // Another authenticated user CAN update shop details and location (lat/lng, address, locality)
  await assertSucceeds(
    studentDb.collection("nearbyServiceListings").doc("nb_kalyani_seed_1").update({
      address: "Station Road, Near Bus Stand, Kalyani, Nadia",
      area: "Kalyani Central",
      locality: "Kalyani Central",
      lat: 22.9751,
      lng: 88.4345,
      updatedBy: STUDENT_UID,
      updatedByName: "Alice Sen",
      updatedAt: pastTime(2000),
    })
  );

  // Contributor CANNOT self-mark ADMIN_VERIFIED, tamper with submittedBy, archive, or delete
  await assertFails(
    farmerDb.collection("nearbyServiceListings").doc("nb_self_verified").set({
      name: "Fake Self Verified Shop",
      category: "FERTILIZER_SHOP",
      pinCode: "741235",
      address: "Kalyani Market",
      area: "Kalyani",
      district: "Nadia",
      state: "West Bengal",
      verificationStatus: "ADMIN_VERIFIED",
      published: true,
      submittedBy: FARMER_UID,
      submittedByName: "Rahul Das",
      verifiedBy: FARMER_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    nbRef.update({ verificationStatus: "ADMIN_VERIFIED", updatedBy: FARMER_UID, updatedAt: pastTime(1000) })
  );
  await assertFails(
    nbRef.update({ isArchived: true, published: false, updatedBy: FARMER_UID, updatedAt: pastTime(1000) })
  );
  await assertFails(nbRef.delete());

  // Invalid 5-digit PIN or invalid category MUST fail even for Admin
  await assertFails(
    adminDb.collection("nearbyServiceListings").doc("nb_bad_pin").set({
      name: "Bad PIN Shop",
      category: "SEED_SHOP",
      pinCode: "74123",
      address: "Kalyani",
      district: "Nadia",
      state: "West Bengal",
      verificationStatus: "ADMIN_VERIFIED",
      published: true,
      submittedBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    adminDb.collection("nearbyServiceListings").doc("nb_bad_cat").set({
      name: "Bad Category Shop",
      category: "INVALID_CATEGORY",
      pinCode: "741235",
      address: "Kalyani",
      district: "Nadia",
      state: "West Bengal",
      verificationStatus: "ADMIN_VERIFIED",
      published: true,
      submittedBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Admin retains full privileges: verify, unpublish, and republish
  await assertSucceeds(
    adminDb.collection("nearbyServiceListings").doc("nb_kalyani_seed_1").update({
      verificationStatus: "ADMIN_VERIFIED",
      approvalStatus: "APPROVED",
      publicationStatus: "PUBLISHED",
      published: true,
      verifiedBy: ADMIN_UID,
      lat: 22.9751,
      lng: 88.4345,
      updatedAt: pastTime(1000),
    })
  );
  await assertSucceeds(guestDb.collection("nearbyServiceListings").doc("nb_kalyani_seed_1").get());
  await assertSucceeds(studentDb.collection("nearbyServiceListings").doc("nb_kalyani_seed_1").get());

  // Admin can unpublish a shop -> Guest & other users lose public read immediately
  await assertSucceeds(
    adminDb.collection("nearbyServiceListings").doc("nb_kalyani_seed_1").update({
      published: false,
      publicationStatus: "UNPUBLISHED",
      approvalStatus: "APPROVED",
      updatedAt: pastTime(900),
    })
  );
  await assertFails(guestDb.collection("nearbyServiceListings").doc("nb_kalyani_seed_1").get());
  await assertSucceeds(
    adminDb.collection("nearbyServiceListings").doc("nb_kalyani_seed_1").update({
      published: true,
      publicationStatus: "PUBLISHED",
      approvalStatus: "APPROVED",
      updatedAt: pastTime(850),
    })
  );

  // 2. /shgDirectoryListings — Contributor submits an SHG with village, Gram Panchayat, block, products & optional coords
  const shgRef = studentDb.collection("shgDirectoryListings").doc("shg_nadia_1");
  await assertSucceeds(
    shgRef.set({
      shgName: "Sabuj Sathi Mahila Swanirbhar Dal",
      shgNameBn: "সবুজ সাথী মহিলা স্বনির্ভর দল",
      village: "Subarnapur",
      gramPanchayat: "Biroli GP",
      block: "Haringhata",
      area: "Subarnapur, Haringhata",
      district: "Nadia",
      state: "West Bengal",
      address: "Subarnapur Village, Biroli GP, Haringhata, Nadia",
      pinCode: "741249",
      contactName: "Anima Roy",
      contactPhone: "9830098765",
      activities: ["Organic Vegetables", "Spice Processing"],
      products: ["Turmeric Powder", "Seasonal Vegetables"],
      services: ["Seed Distribution", "Collective Marketing"],
      entrepreneurshipInfo: "Packaged turmeric & chilli powder under Anandadhara Sangha",
      govtSupport: "Anandadhara (WBSRLM — West Bengal)",
      verificationStatus: "PENDING_REVIEW",
      approvalStatus: "PENDING",
      published: false,
      submittedBy: STUDENT_UID,
      submittedByName: "Alice Sen",
      verifiedBy: "",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Submitter can read own pending SHG; Guest & other users CANNOT; contributor CANNOT self-publish
  await assertSucceeds(studentDb.collection("shgDirectoryListings").doc("shg_nadia_1").get());
  await assertFails(guestDb.collection("shgDirectoryListings").doc("shg_nadia_1").get());
  await assertFails(farmerDb.collection("shgDirectoryListings").doc("shg_nadia_1").get());
  await assertFails(
    shgRef.update({ verificationStatus: "ADMIN_VERIFIED", published: true, updatedAt: pastTime(800) })
  );

  // Admin cannot publish SHG with verificationStatus != ADMIN_VERIFIED
  await assertFails(
    adminDb.collection("shgDirectoryListings").doc("shg_nadia_1").update({
      verificationStatus: "PENDING_REVIEW",
      published: true,
      updatedAt: pastTime(700),
    })
  );

  // Admin verifies & publishes SHG with verified OSM coordinates -> Guest & Farmer can read it
  await assertSucceeds(
    adminDb.collection("shgDirectoryListings").doc("shg_nadia_1").update({
      verificationStatus: "ADMIN_VERIFIED",
      approvalStatus: "APPROVED",
      published: true,
      lat: 22.9522,
      lng: 88.5588,
      verifiedBy: ADMIN_UID,
      updatedAt: pastTime(600),
    })
  );
  await assertSucceeds(guestDb.collection("shgDirectoryListings").doc("shg_nadia_1").get());
  await assertSucceeds(farmerDb.collection("shgDirectoryListings").doc("shg_nadia_1").get());

  // 3. /directoryAuditLogs — Immutable append-only audit trail for submissions & Admin approvals
  const subLogRef = farmerDb.collection("directoryAuditLogs").doc("audit_shop_sub_1");
  await assertSucceeds(
    subLogRef.set({
      entityType: "NEARBY_SHOP",
      entityId: "nb_kalyani_seed_1",
      entityName: "Kalyani Krishak Beej Bhandar",
      pinCode: "741235",
      action: "SHOP_SUBMITTED",
      actorUid: FARMER_UID,
      actorName: "Rahul Das",
      summary: "Community shop submission pending verification",
      createdAt: ts,
    })
  );

  // Contributor CANNOT forge an ADMIN_APPROVED log or spoof another actorUid
  await assertFails(
    farmerDb.collection("directoryAuditLogs").doc("audit_forged_approve").set({
      entityType: "NEARBY_SHOP",
      entityId: "nb_kalyani_seed_1",
      entityName: "Kalyani Krishak Beej Bhandar",
      pinCode: "741235",
      action: "ADMIN_APPROVED",
      actorUid: FARMER_UID,
      actorName: "Rahul Das",
      summary: "Spoofed approval",
      createdAt: ts,
    })
  );
  await assertFails(
    studentDb.collection("directoryAuditLogs").doc("audit_spoof_uid").set({
      entityType: "SHG",
      entityId: "shg_nadia_1",
      entityName: "Sabuj Sathi",
      pinCode: "741249",
      action: "SHG_SUBMITTED",
      actorUid: FARMER_UID,
      actorName: "Spoof",
      summary: "",
      createdAt: ts,
    })
  );

  // Admin CAN log ADMIN_APPROVED and read all logs; Guest & unrelated users CANNOT read contributor's log
  const adminLogRef = adminDb.collection("directoryAuditLogs").doc("audit_admin_approve_1");
  await assertSucceeds(
    adminLogRef.set({
      entityType: "NEARBY_SHOP",
      entityId: "nb_kalyani_seed_1",
      entityName: "Kalyani Krishak Beej Bhandar",
      pinCode: "741235",
      action: "ADMIN_APPROVED",
      actorUid: ADMIN_UID,
      actorName: "Founder Admin",
      summary: "Verified address and coordinates on ground",
      createdAt: pastTime(500),
    })
  );
  await assertSucceeds(farmerDb.collection("directoryAuditLogs").doc("audit_shop_sub_1").get());
  await assertFails(guestDb.collection("directoryAuditLogs").doc("audit_shop_sub_1").get());
  await assertFails(studentDb.collection("directoryAuditLogs").doc("audit_shop_sub_1").get());
  await assertSucceeds(adminDb.collection("directoryAuditLogs").doc("audit_shop_sub_1").get());
  await assertSucceeds(adminDb.collection("directoryAuditLogs").doc("audit_admin_approve_1").get());

  // IMMUTABILITY: Neither contributor nor Admin can update or delete any audit log
  await assertFails(subLogRef.update({ summary: "Tampered" }));
  await assertFails(subLogRef.delete());
  await assertFails(adminLogRef.update({ summary: "Altered audit" }));
  await assertFails(adminLogRef.delete());

  // Admin cleanup of directory items succeeds
  await assertSucceeds(adminDb.collection("nearbyServiceListings").doc("nb_kalyani_seed_1").delete());
  await assertSucceeds(adminDb.collection("shgDirectoryListings").doc("shg_nadia_1").delete());
});

test("Phase 6 Skill Zone: Admin CRUD & publish/unpublish on skillPrograms & skillCareerResources; owner-only skillProgress with strict completion integrity", async () => {
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const studentDb = testEnv.authenticatedContext(STUDENT_UID, {
    email: "alice@agri.edu.in",
    email_verified: true,
  }).firestore();
  const farmerDb = testEnv.authenticatedContext(FARMER_UID, {
    email: "rahul@farm.in",
    email_verified: true,
  }).firestore();
  const guestDb = testEnv.unauthenticatedContext().firestore();
  const ts = pastTime(5000);

  // 1. /skillPrograms — Admin creates a Draft program -> Guest & Student CANNOT read Draft
  const progRef = adminDb.collection("skillPrograms").doc("prog_hort_1");
  await assertSucceeds(
    progRef.set({
      title: "Commercial Vegetable Nursery Training",
      titleBn: "বাণিজ্যিক সবজি নার্সারি প্রশিক্ষণ",
      category: "NURSERY_HORTICULTURE",
      targetRoles: ["FARMER", "WOMEN_FARMER", "STUDENT"],
      provider: "ICAR-KVK Nadia",
      description: "Hands-on protray seedling production and nursery management.",
      eligibility: "Farmers, SHGs, and agriculture students",
      duration: "2 weeks",
      verifiedFees: "Free government KVK batch",
      certificateDetails: "KVK participation certificate issued upon batch completion",
      youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      courseUrl: "https://kvk.icar.gov.in/",
      pdfUrl: "",
      applicationUrl: "https://kvk.icar.gov.in/",
      officialSourceUrl: "https://kvk.icar.gov.in/",
      certificateUrl: "",
      lessons: [
        { id: "l1", title: "Protray Media Preparation" },
        { id: "l2", title: "Seedling Hardening & Pest Control" }
      ],
      published: false,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(guestDb.collection("skillPrograms").doc("prog_hort_1").get());
  await assertFails(studentDb.collection("skillPrograms").doc("prog_hort_1").get());

  // Non-admin CANNOT create, update, or delete skillPrograms
  await assertFails(
    studentDb.collection("skillPrograms").doc("prog_hack").set({
      title: "Unauthorized Course",
      category: "JOB_PREPARATION",
      targetRoles: ["ALL"],
      provider: "Unknown",
      description: "Attempted unauthorized write",
      lessons: [{ id: "l1", title: "Lesson 1" }],
      published: true,
      createdBy: STUDENT_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(studentDb.collection("skillPrograms").doc("prog_hort_1").delete());

  // Invalid category or empty lessons MUST fail even for Admin
  await assertFails(
    adminDb.collection("skillPrograms").doc("prog_bad_cat").set({
      title: "Bad Category",
      category: "INVALID_SKILL_CAT",
      targetRoles: ["ALL"],
      provider: "Test",
      description: "Invalid category test",
      lessons: [{ id: "l1", title: "L1" }],
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    adminDb.collection("skillPrograms").doc("prog_no_lessons").set({
      title: "No Lessons Program",
      category: "FINANCIAL_LITERACY",
      targetRoles: ["ALL"],
      provider: "Test",
      description: "Must require at least 1 lesson",
      lessons: [],
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Admin publishes -> Guest & Student CAN read; Admin unpublishes -> Guest CANNOT read
  await assertSucceeds(progRef.update({ published: true, updatedAt: pastTime(2000) }));
  await assertSucceeds(guestDb.collection("skillPrograms").doc("prog_hort_1").get());
  await assertSucceeds(studentDb.collection("skillPrograms").doc("prog_hort_1").get());
  await assertSucceeds(progRef.update({ published: false, updatedAt: pastTime(1500) }));
  await assertFails(guestDb.collection("skillPrograms").doc("prog_hort_1").get());
  await assertSucceeds(progRef.update({ published: true, updatedAt: pastTime(1000) }));

  // 2. /skillCareerResources — Admin creates Verified Notification & Career Guidance
  const careerRef = adminDb.collection("skillCareerResources").doc("career_afo_1");
  await assertSucceeds(
    careerRef.set({
      title: "IBPS AFO Interview Preparation Checklist",
      titleBn: "IBPS AFO ইন্টারভিউ প্রস্তুতি",
      recordKind: "CAREER_GUIDANCE",
      prepCategory: "INTERVIEW_PREP",
      targetRoles: ["STUDENT"],
      organization: "Guru Ji Vision Mentorship",
      summary: "Structured interview preparation checklist for agriculture graduates.",
      eligibility: "Agriculture & allied graduates",
      deadline: "",
      officialSourceUrl: "https://www.ibps.in/",
      applicationUrl: "",
      youtubeUrl: "",
      pdfUrl: "",
      verifiedNote: "General preparation guide only",
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(guestDb.collection("skillCareerResources").doc("career_afo_1").get());
  await assertFails(
    farmerDb.collection("skillCareerResources").doc("career_afo_1").update({
      title: "Tampered",
      updatedAt: pastTime(500),
    })
  );

  // 3. /users/{uid}/skillProgress — Owner-only Enrolment, Progress & STRICT Completion Integrity
  const userProgRef = studentDb.collection("users").doc(STUDENT_UID).collection("skillProgress").doc("prog_hort_1");

  // Enrol with 0 of 2 lessons done -> succeeds (completed=false, certificateUnlocked=false)
  await assertSucceeds(
    userProgRef.set({
      programId: "prog_hort_1",
      programTitle: "Commercial Vegetable Nursery Training",
      category: "NURSERY_HORTICULTURE",
      provider: "ICAR-KVK Nadia",
      enrolled: true,
      totalLessons: 2,
      completedLessonIds: [],
      progressPercent: 0,
      completed: false,
      certificateUnlocked: false,
      enrolledAt: ts,
      updatedAt: ts,
    })
  );

  // CRITICAL: Forged completion or certificate unlock when only 1 of 2 lessons done MUST FAIL!
  await assertFails(
    userProgRef.update({
      completedLessonIds: ["l1"],
      progressPercent: 100,
      completed: true,
      certificateUnlocked: true,
      updatedAt: pastTime(1000),
    })
  );
  await assertFails(
    userProgRef.update({
      completedLessonIds: ["l1"],
      progressPercent: 50,
      completed: false,
      certificateUnlocked: true,
      updatedAt: pastTime(1000),
    })
  );

  // Valid partial progress (1 of 2 lessons = 50%, completed=false) -> succeeds
  await assertSucceeds(
    userProgRef.update({
      completedLessonIds: ["l1"],
      progressPercent: 50,
      completed: false,
      certificateUnlocked: false,
      updatedAt: pastTime(900),
    })
  );

  // Valid full completion (2 of 2 lessons = 100%, completed=true, certificateUnlocked=true) -> succeeds
  await assertSucceeds(
    userProgRef.update({
      completedLessonIds: ["l1", "l2"],
      progressPercent: 100,
      completed: true,
      certificateUnlocked: true,
      completedAt: pastTime(500),
      updatedAt: pastTime(500),
    })
  );

  // Owner isolation: Farmer, Guest & even Admin CANNOT read or overwrite Student's private skillProgress
  await assertFails(farmerDb.collection("users").doc(STUDENT_UID).collection("skillProgress").doc("prog_hort_1").get());
  await assertFails(guestDb.collection("users").doc(STUDENT_UID).collection("skillProgress").doc("prog_hort_1").get());
  await assertFails(adminDb.collection("users").doc(STUDENT_UID).collection("skillProgress").doc("prog_hort_1").get());

  // Cleanup
  await assertSucceeds(userProgRef.delete());
  await assertSucceeds(progRef.delete());
  await assertSucceeds(careerRef.delete());
});

test("Automatic Nearby Services System: OSM AUTO_DISCOVERED, multi-category, sourceData/adminOverrides protection, archive invariant, /nearbySyncRuns & /nearbySyncMeta rules", async () => {
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const farmerDb = testEnv.authenticatedContext(FARMER_UID, {
    email: "rahul@farm.in",
    email_verified: true,
  }).firestore();
  const studentDb = testEnv.authenticatedContext(STUDENT_UID, {
    email: "alice@agri.edu.in",
    email_verified: true,
  }).firestore();
  const guestDb = testEnv.unauthenticatedContext().firestore();
  const ts = pastTime(4000);

  const osmDocRef = adminDb.collection("nearbyServiceListings").doc("osm_node_998877");

  // 1. Admin creates AUTO_DISCOVERED multi-category OSM listing with empty pinCode (allowed ONLY when osmElementId is set) & published=false
  await assertSucceeds(
    osmDocRef.set({
      osmElementId: "node/998877",
      name: "Kalyani Krishi Bhandar",
      nameBn: "",
      category: "FERTILIZER_SHOP",
      categories: ["FERTILIZER_SHOP", "SEED_SHOP", "PESTICIDE_SHOP"],
      address: "Station Road, Kalyani",
      area: "Kalyani",
      district: "Nadia",
      state: "West Bengal",
      pinCode: "",
      phone: "",
      website: "https://example.org/krishi",
      openingHours: "Mo-Sa 08:00-20:00",
      notes: "",
      lat: 22.9751,
      lng: 88.4345,
      dataSource: "OpenStreetMap (Overpass API)",
      sourceData: {
        osmElementId: "node/998877",
        name: "Kalyani Krishi Bhandar",
        categories: ["FERTILIZER_SHOP", "SEED_SHOP", "PESTICIDE_SHOP"]
      },
      adminOverrides: {},
      sourceUpdatedAt: "2026-11-28T10:00:00.000Z",
      lastSyncedAt: "2026-11-28T10:00:00.000Z",
      sourceChanged: false,
      sourceMissing: false,
      verificationStatus: "AUTO_DISCOVERED",
      approvalStatus: "PENDING",
      publicationStatus: "UNPUBLISHED",
      published: false,
      isArchived: false,
      submittedBy: ADMIN_UID,
      submittedByName: "Admin Sync",
      verifiedBy: "",
      lastVerifiedDate: "",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Unpublished AUTO_DISCOVERED listing is hidden from Guest & Farmer
  await assertFails(guestDb.collection("nearbyServiceListings").doc("osm_node_998877").get());
  await assertFails(farmerDb.collection("nearbyServiceListings").doc("osm_node_998877").get());

  // 2. Non-Admin contributor CANNOT spoof AUTO_DISCOVERED, osmElementId, adminOverrides, isArchived, or published=true
  await assertFails(
    farmerDb.collection("nearbyServiceListings").doc("spoof_osm_1").set({
      osmElementId: "node/111111",
      name: "Fake Spoofed Shop",
      category: "MEDICAL_PHARMACY",
      categories: ["MEDICAL_PHARMACY"],
      address: "Main Road",
      district: "Nadia",
      state: "West Bengal",
      pinCode: "741235",
      verificationStatus: "AUTO_DISCOVERED",
      approvalStatus: "PENDING",
      published: false,
      submittedBy: FARMER_UID,
      submittedByName: "Farmer",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    farmerDb.collection("nearbyServiceListings").doc("spoof_pub_1").set({
      name: "Unapproved Public Shop",
      category: "MEDICAL_PHARMACY",
      categories: ["MEDICAL_PHARMACY"],
      address: "Main Road",
      district: "Nadia",
      state: "West Bengal",
      pinCode: "741235",
      verificationStatus: "PENDING_REVIEW",
      approvalStatus: "PENDING",
      published: true,
      submittedBy: FARMER_UID,
      submittedByName: "Farmer",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    farmerDb.collection("nearbyServiceListings").doc("spoof_overrides_1").set({
      name: "Override Attempt",
      category: "GROCERY_GENERAL",
      categories: ["GROCERY_GENERAL"],
      address: "Main Road",
      district: "Nadia",
      state: "West Bengal",
      pinCode: "741235",
      adminOverrides: { name: "Injected" },
      verificationStatus: "PENDING_REVIEW",
      approvalStatus: "PENDING",
      published: false,
      submittedBy: FARMER_UID,
      submittedByName: "Farmer",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Non-OSM listing with empty pinCode or invalid 5-digit PIN MUST fail
  await assertFails(
    adminDb.collection("nearbyServiceListings").doc("manual_bad_pin").set({
      name: "Manual No PIN",
      category: "MEDICAL_PHARMACY",
      categories: ["MEDICAL_PHARMACY"],
      address: "Main Road",
      district: "Nadia",
      state: "West Bengal",
      pinCode: "",
      verificationStatus: "ADMIN_VERIFIED",
      approvalStatus: "APPROVED",
      publicationStatus: "PUBLISHED",
      published: true,
      isArchived: false,
      submittedBy: ADMIN_UID,
      submittedByName: "Admin",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 3. Admin adds protected adminOverrides & publishes -> Guest & Student CAN read via get() AND public query!
  await assertSucceeds(
    osmDocRef.update({
      phone: "+91-9830011223",
      pinCode: "741235",
      adminOverrides: {
        phone: "+91-9830011223",
        pinCode: "741235"
      },
      verificationStatus: "ADMIN_VERIFIED",
      approvalStatus: "APPROVED",
      publicationStatus: "PUBLISHED",
      published: true,
      verifiedBy: ADMIN_UID,
      lastVerifiedDate: "2026-11-28",
      updatedAt: pastTime(2000),
    })
  );
  await assertSucceeds(guestDb.collection("nearbyServiceListings").doc("osm_node_998877").get());
  await assertSucceeds(studentDb.collection("nearbyServiceListings").where("published", "==", true).get());

  // 4. Archive invariant: setting isArchived=true with published=true MUST FAIL!
  await assertFails(
    osmDocRef.update({
      isArchived: true,
      publicationStatus: "ARCHIVED",
      published: true,
      updatedAt: pastTime(1500),
    })
  );

  // Valid archive (isArchived=true, publicationStatus='ARCHIVED', published=false) succeeds & hides from Guest immediately
  await assertSucceeds(
    osmDocRef.update({
      isArchived: true,
      publicationStatus: "ARCHIVED",
      published: false,
      updatedAt: pastTime(1200),
    })
  );
  await assertFails(guestDb.collection("nearbyServiceListings").doc("osm_node_998877").get());

  // 5. /nearbySyncRuns — Admin create & read; immutable (no update/delete); non-Admin blocked
  const syncRunRef = adminDb.collection("nearbySyncRuns").doc("run_20261128_1");
  await assertSucceeds(
    syncRunRef.set({
      triggerType: "ADMIN_MANUAL",
      triggeredByUid: ADMIN_UID,
      triggeredByName: "Admin",
      areaLabel: "PIN 741235 — Nadia, West Bengal",
      radiusKm: 10,
      status: "SUCCESS",
      discoveredCount: 8,
      newCount: 3,
      updatedCount: 2,
      unchangedCount: 3,
      duplicateCount: 0,
      flaggedMissingCount: 0,
      errorMessage: "",
      startedAt: ts,
      completedAt: ts,
      createdAt: ts,
    })
  );
  await assertSucceeds(syncRunRef.get());
  await assertFails(syncRunRef.update({ status: "FAILED" }));
  await assertFails(syncRunRef.delete());
  await assertFails(farmerDb.collection("nearbySyncRuns").doc("run_20261128_1").get());
  await assertFails(guestDb.collection("nearbySyncRuns").doc("run_20261128_1").get());
  await assertFails(
    farmerDb.collection("nearbySyncRuns").doc("run_spoof").set({
      triggerType: "ADMIN_MANUAL",
      triggeredByUid: FARMER_UID,
      triggeredByName: "Farmer",
      areaLabel: "Spoof",
      radiusKm: 5,
      status: "SUCCESS",
      discoveredCount: 1,
      newCount: 1,
      updatedCount: 0,
      unchangedCount: 0,
      duplicateCount: 0,
      flaggedMissingCount: 0,
      errorMessage: "",
      createdAt: ts,
    })
  );

  // 6. /nearbySyncMeta/latest — Guest can read 'latest', Admin writes, preserves lastSuccessfulSyncAt on FAILED, non-Admin blocked, no delete
  const metaRef = adminDb.collection("nearbySyncMeta").doc("latest");
  await assertSucceeds(
    metaRef.set({
      lastSyncedAt: "2026-11-28T10:00:00.000Z",
      lastSuccessfulSyncAt: "2026-11-28T10:00:00.000Z",
      lastStatus: "SUCCESS",
      lastTriggerType: "ADMIN_MANUAL",
      lastAreaLabel: "PIN 741235 — Nadia, West Bengal",
      lastDiscoveredCount: 8,
      lastNewCount: 3,
      lastError: "",
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    metaRef.set({
      lastSyncedAt: "2026-11-28T10:00:00.000Z",
      lastSuccessfulSyncAt: "2026-11-28T10:00:00.000Z",
      lastStatus: "FAILED",
      lastTriggerType: "ADMIN_MANUAL",
      lastAreaLabel: "PIN 741235",
      lastDiscoveredCount: 8,
      lastNewCount: 3,
      lastError: "Overpass API timeout",
      updatedAt: pastTime(500),
    })
  );
  await assertSucceeds(guestDb.collection("nearbySyncMeta").doc("latest").get());
  await assertFails(farmerDb.collection("nearbySyncMeta").doc("latest").update({ lastStatus: "FAILED" }));
  await assertFails(metaRef.delete());

  // Cleanup
  await assertSucceeds(osmDocRef.delete());
});

test("Phase 4 Women Success Stories: user contribution, ownership, moderation workflow, legacy preservation, script blocking & unauthenticated access", async () => {
  const guestDb = testEnv.unauthenticatedContext().firestore();
  const userADb = testEnv.authenticatedContext(STUDENT_UID, {
    email: "usera@agri.edu.in",
    email_verified: true,
  }).firestore();
  const userBDb = testEnv.authenticatedContext(FARMER_UID, {
    email: "userb@farm.in",
    email_verified: true,
  }).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const ts = pastTime(5000);

  // 0. Existing legacy Admin-added story (ACTIVE, no moderationStatus) remains intact & publicly readable
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    await ctx.firestore().collection("communityPosts").doc("legacy_admin_story").set({
      authorId: ADMIN_UID,
      authorName: "Guru Ji Vision Editorial",
      collegeGroup: "Women Farmer Zone",
      topic: "FARM_TALK",
      board: "WOMEN_FARMER",
      category: "SUCCESS_STORIES",
      district: "Nadia, West Bengal",
      title: "Legacy Admin Success Story: Organic Seed Bank",
      body: "Women SHG members in Nadia established a thriving indigenous seed bank.",
      helpfulCount: 3,
      commentCount: 0,
      status: "ACTIVE",
      createdAt: ts,
      updatedAt: ts,
    });
  });
  await assertSucceeds(guestDb.collection("communityPosts").doc("legacy_admin_story").get());
  await assertFails(guestDb.collection("communityPosts").doc("legacy_admin_story").update({ title: "Hacked" }));

  // 1. User A submits a valid Women Success Story -> stored as PENDING + HIDDEN with authorId == User A UID
  const storyARef = userADb.collection("communityPosts").doc("wf_story_user_a");
  await assertSucceeds(
    storyARef.set({
      authorId: STUDENT_UID,
      authorName: "Ananya Mondal",
      collegeGroup: "Women Farmer Zone",
      topic: "FARM_TALK",
      board: "WOMEN_FARMER",
      category: "SUCCESS_STORIES",
      storyCategory: "AGRI_INNOVATION",
      location: "Kalna, Purba Bardhaman, West Bengal",
      district: "Kalna, Purba Bardhaman, West Bengal",
      title: "How Our SHG Built an Oyster Mushroom Unit",
      body: "We started with 50 bags after KVK training and scaled to 400 bags per month with steady local sales.",
      imageUrl: "https://firebasestorage.googleapis.com/v0/b/demo/o/women_story_images%2F" + STUDENT_UID + "%2Fphoto.jpg",
      imagePath: `women_story_images/${STUDENT_UID}/1700000000_photo.jpg`,
      moderationStatus: "PENDING",
      status: "HIDDEN",
      helpfulCount: 0,
      commentCount: 0,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Pending story is readable by User A and Admin, but STRICTLY BLOCKED from unauthenticated users and User B
  await assertSucceeds(userADb.collection("communityPosts").doc("wf_story_user_a").get());
  await assertSucceeds(adminDb.collection("communityPosts").doc("wf_story_user_a").get());
  await assertFails(guestDb.collection("communityPosts").doc("wf_story_user_a").get());
  await assertFails(userBDb.collection("communityPosts").doc("wf_story_user_a").get());

  // User A CANNOT self-approve on create or spoof another user's authorId or imagePath
  await assertFails(
    userADb.collection("communityPosts").doc("wf_story_self_approve").set({
      authorId: STUDENT_UID,
      authorName: "Ananya Mondal",
      collegeGroup: "Women Farmer Zone",
      topic: "FARM_TALK",
      board: "WOMEN_FARMER",
      category: "SUCCESS_STORIES",
      storyCategory: "CROP_FARMING",
      location: "Nadia",
      district: "Nadia",
      title: "Trying to Self-Approve",
      body: "Regular users must never be allowed to publish directly without Admin moderation.",
      moderationStatus: "APPROVED",
      status: "ACTIVE",
      helpfulCount: 0,
      commentCount: 0,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    userADb.collection("communityPosts").doc("wf_story_spoof_uid").set({
      authorId: FARMER_UID,
      authorName: "Spoofed User",
      collegeGroup: "Women Farmer Zone",
      topic: "FARM_TALK",
      board: "WOMEN_FARMER",
      category: "SUCCESS_STORIES",
      storyCategory: "CROP_FARMING",
      location: "Nadia",
      district: "Nadia",
      title: "Spoofed Ownership Attempt",
      body: "Attempting to submit a story under User B's UID must be rejected.",
      moderationStatus: "PENDING",
      status: "HIDDEN",
      helpfulCount: 0,
      commentCount: 0,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Script / unsafe HTML injection & javascript: URL rejected by Firestore rules
  await assertFails(
    userADb.collection("communityPosts").doc("wf_story_xss").set({
      authorId: STUDENT_UID,
      authorName: "Ananya",
      collegeGroup: "Women Farmer Zone",
      topic: "FARM_TALK",
      board: "WOMEN_FARMER",
      category: "SUCCESS_STORIES",
      storyCategory: "CROP_FARMING",
      location: "Nadia",
      district: "Nadia",
      title: "Safe Title",
      body: "Hello <script>alert(1)</script> farmers!",
      moderationStatus: "PENDING",
      status: "HIDDEN",
      helpfulCount: 0,
      commentCount: 0,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    userADb.collection("communityPosts").doc("wf_story_bad_img").set({
      authorId: STUDENT_UID,
      authorName: "Ananya",
      collegeGroup: "Women Farmer Zone",
      topic: "FARM_TALK",
      board: "WOMEN_FARMER",
      category: "SUCCESS_STORIES",
      storyCategory: "CROP_FARMING",
      location: "Nadia",
      district: "Nadia",
      title: "Bad Image URL Story",
      body: "Trying to inject a javascript URL in imageUrl field must fail.",
      imageUrl: "javascript:alert(1)",
      moderationStatus: "PENDING",
      status: "HIDDEN",
      helpfulCount: 0,
      commentCount: 0,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 2. User A can edit their OWN story (while staying PENDING/HIDDEN, preserving authorId)
  await assertSucceeds(
    storyARef.update({
      title: "How Our Women SHG Scaled an Oyster Mushroom Unit",
      body: "Updated full story: We started with 50 bags after KVK training and scaled to 500 bags per month.",
      location: "Kalna II, Purba Bardhaman, West Bengal",
      district: "Kalna II, Purba Bardhaman, West Bengal",
      moderationStatus: "PENDING",
      status: "HIDDEN",
      updatedAt: pastTime(4000),
    })
  );
  // User A CANNOT change authorId or self-approve during edit
  await assertFails(
    storyARef.update({
      authorId: FARMER_UID,
      updatedAt: pastTime(3800),
    })
  );
  await assertFails(
    storyARef.update({
      moderationStatus: "APPROVED",
      status: "ACTIVE",
      updatedAt: pastTime(3700),
    })
  );

  // 3. User B submits their OWN story independently (Draft -> Pending)
  const storyBRef = userBDb.collection("communityPosts").doc("wf_story_user_b");
  await assertSucceeds(
    storyBRef.set({
      authorId: FARMER_UID,
      authorName: "Ruma Devi",
      collegeGroup: "Women Farmer Zone",
      topic: "FARM_TALK",
      board: "WOMEN_FARMER",
      category: "SUCCESS_STORIES",
      storyCategory: "DAIRY_LIVESTOCK",
      location: "Bankura, West Bengal",
      district: "Bankura, West Bengal",
      title: "Expanding Our Family Dairy Cooperative",
      body: "Started with two cows and dairy cooperative support; now supplying 60 litres daily.",
      moderationStatus: "DRAFT",
      status: "HIDDEN",
      helpfulCount: 0,
      commentCount: 0,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 4. User A CANNOT edit or delete User B's story, and User B CANNOT edit or delete User A's story
  await assertFails(
    userADb.collection("communityPosts").doc("wf_story_user_b").update({
      title: "Unauthorized Edit by User A",
      moderationStatus: "PENDING",
      status: "HIDDEN",
      updatedAt: pastTime(3500),
    })
  );
  await assertFails(userADb.collection("communityPosts").doc("wf_story_user_b").delete());
  await assertFails(
    userBDb.collection("communityPosts").doc("wf_story_user_a").update({
      title: "Unauthorized Edit by User B",
      moderationStatus: "PENDING",
      status: "HIDDEN",
      updatedAt: pastTime(3500),
    })
  );
  await assertFails(userBDb.collection("communityPosts").doc("wf_story_user_a").delete());

  // 5. Admin approves User A's story -> now publicly readable by guest and User B!
  await assertSucceeds(
    adminDb.collection("communityPosts").doc("wf_story_user_a").update({
      moderationStatus: "APPROVED",
      status: "ACTIVE",
      moderationNote: "",
      moderatedBy: ADMIN_UID,
      moderatedAt: pastTime(3000),
      updatedAt: pastTime(3000),
    })
  );
  await assertSucceeds(guestDb.collection("communityPosts").doc("wf_story_user_a").get());
  await assertSucceeds(userBDb.collection("communityPosts").doc("wf_story_user_a").get());

  // Admin can edit story content, remove image, hide, reject, and delete ANY story
  await assertSucceeds(
    adminDb.collection("communityPosts").doc("wf_story_user_a").update({
      title: "How Kalna Women SHG Scaled an Oyster Mushroom Unit",
      imageUrl: "",
      imagePath: "",
      updatedAt: pastTime(2500),
    })
  );
  await assertSucceeds(
    adminDb.collection("communityPosts").doc("wf_story_user_b").update({
      moderationStatus: "REJECTED",
      status: "HIDDEN",
      moderationNote: "Please add a bit more detail about feed management.",
      moderatedBy: ADMIN_UID,
      moderatedAt: pastTime(2000),
      updatedAt: pastTime(2000),
    })
  );
  // Rejected story remains strictly hidden from guests and User A
  await assertFails(guestDb.collection("communityPosts").doc("wf_story_user_b").get());
  await assertFails(userADb.collection("communityPosts").doc("wf_story_user_b").get());
  // Owner User B can still read their rejected story & edit/resubmit it
  await assertSucceeds(userBDb.collection("communityPosts").doc("wf_story_user_b").get());
  await assertSucceeds(
    userBDb.collection("communityPosts").doc("wf_story_user_b").update({
      body: "Updated with full green fodder and mineral mixture details; supplying 65 litres daily.",
      moderationStatus: "PENDING",
      status: "HIDDEN",
      updatedAt: pastTime(1500),
    })
  );

  // Admin can hide approved story -> immediately blocked from unauthenticated read
  await assertSucceeds(
    adminDb.collection("communityPosts").doc("wf_story_user_a").update({
      status: "HIDDEN",
      updatedAt: pastTime(1000),
    })
  );
  await assertFails(guestDb.collection("communityPosts").doc("wf_story_user_a").get());

  // Admin deletes inappropriate/test story
  await assertSucceeds(adminDb.collection("communityPosts").doc("wf_story_user_b").delete());

  // Unauthenticated user CANNOT create or delete any story
  await assertFails(
    guestDb.collection("communityPosts").doc("guest_story").set({
      authorId: "guest",
      authorName: "Guest",
      collegeGroup: "Women Farmer Zone",
      topic: "FARM_TALK",
      board: "WOMEN_FARMER",
      category: "SUCCESS_STORIES",
      title: "Unauthenticated Story",
      body: "Guests must never be able to create stories.",
      moderationStatus: "PENDING",
      status: "HIDDEN",
      helpfulCount: 0,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(guestDb.collection("communityPosts").doc("legacy_admin_story").delete());
});

test("Phase 5 — Zone-Isolated Money Management across all 5 zones, immutable zoneId, and strict cross-user/admin privacy", async () => {
  const ts = pastTime(6000);
  const userADb = testEnv.authenticatedContext(STUDENT_UID, {
    email: "alice@agri.edu.in",
    email_verified: true,
  }).firestore();
  const userBDb = testEnv.authenticatedContext(FARMER_UID, {
    email: "rahul@farm.in",
    email_verified: true,
  }).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const guestDb = testEnv.unauthenticatedContext().firestore();

  // Seed user profiles (User A = STUDENT with student+farmer enabled, User B = FARMER)
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await db.collection("users").doc(STUDENT_UID).set({
      userId: STUDENT_UID,
      displayName: "Alice Sen",
      email: "alice@agri.edu.in",
      role: "STUDENT",
      financialProfiles: ["student", "farmer"],
      institutionOrVillage: "BCKV Nadia",
      district: "Nadia",
      semester: 4,
      language: "EN",
      createdAt: ts,
      updatedAt: ts,
    });
    await db.collection("users").doc(FARMER_UID).set({
      userId: FARMER_UID,
      displayName: "Rahul Das",
      email: "rahul@farm.in",
      role: "FARMER",
      financialProfiles: ["farmer"],
      institutionOrVillage: "Memari",
      district: "Purba Bardhaman",
      semester: 0,
      language: "BN",
      createdAt: ts,
      updatedAt: ts,
    });
  });

  // 1. User A writes to Student ledger (with optional zoneId: "student") & Farmer ledger (zoneId: "farmer")
  await assertSucceeds(
    userADb.collection("users").doc(STUDENT_UID).collection("studentFinancialTransactions").doc("tx_stu_1").set({
      userId: STUDENT_UID,
      profileType: "student",
      ledgerScope: "STUDENT",
      zoneId: "student",
      title: "Hostel Mess Fee",
      amount: 2400,
      type: "EXPENSE",
      category: "FOOD_MESS",
      note: "April mess bill",
      dateLabel: "2026-04-02",
      sharedWith: "",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    userADb.collection("users").doc(STUDENT_UID).collection("farmerFinancialTransactions").doc("tx_far_1").set({
      userId: STUDENT_UID,
      profileType: "farmer",
      ledgerScope: "FARMER",
      zoneId: "farmer",
      title: "Paddy Seed Purchase",
      amount: 1800,
      type: "EXPENSE",
      category: "SEEDS",
      note: "Swarna paddy seeds",
      dateLabel: "2026-04-03",
      cropTag: "Kharif Paddy",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 2. User A writes strictly zone-isolated records to Women Farmer, Skill, and Agri-Entrepreneurship ledgers
  await assertSucceeds(
    userADb.collection("users").doc(STUDENT_UID).collection("zoneFinancialTransactions").doc("tx_wf_1").set({
      userId: STUDENT_UID,
      zoneId: "women_farmer",
      title: "SHG Monthly Thrift Contribution",
      amount: 500,
      type: "EXPENSE",
      category: "SHG_CONTRIBUTION",
      note: "Kalna Women SHG savings",
      dateLabel: "2026-04-04",
      tag: "Kalna SHG",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    userADb.collection("users").doc(STUDENT_UID).collection("zoneFinancialTransactions").doc("tx_skill_1").set({
      userId: STUDENT_UID,
      zoneId: "skill",
      title: "Drip Irrigation Workshop Fee",
      amount: 950,
      type: "EXPENSE",
      category: "COURSE_FEES",
      note: "Hands-on polyhouse module",
      dateLabel: "2026-04-05",
      tag: "Drip Module",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    userADb.collection("users").doc(STUDENT_UID).collection("zoneFinancialTransactions").doc("tx_ae_1").set({
      userId: STUDENT_UID,
      zoneId: "agri_entrepreneurship",
      title: "Organic Honey Packaging Order",
      amount: 3200,
      type: "EXPENSE",
      category: "PACKAGING_BRANDING",
      note: "Glass jars and FSSAI labels",
      dateLabel: "2026-04-06",
      tag: "Honey Startup",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // User A saves Opening Balance & Budget/Goal per dedicated zone
  await assertSucceeds(
    userADb.collection("users").doc(STUDENT_UID).collection("zoneFinancialBudgets").doc("opening_balance_women_farmer").set({
      userId: STUDENT_UID,
      zoneId: "women_farmer",
      name: "Opening Balance",
      kind: "OPENING_BALANCE",
      targetAmount: 4000,
      savedAmount: 4000,
      monthKey: "2026-04",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    userADb.collection("users").doc(STUDENT_UID).collection("zoneFinancialBudgets").doc("goal_ae_1").set({
      userId: STUDENT_UID,
      zoneId: "agri_entrepreneurship",
      name: "Processing Machinery Reserve",
      kind: "SAVINGS_GOAL",
      targetAmount: 25000,
      savedAmount: 6000,
      monthKey: "2026-04",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 3. Query isolation check: Women Farmer query returns ONLY women_farmer records (never student, farmer, skill, or agri_entrepreneurship)
  const wfSnap = await assertSucceeds(
    userADb
      .collection("users")
      .doc(STUDENT_UID)
      .collection("zoneFinancialTransactions")
      .where("userId", "==", STUDENT_UID)
      .where("zoneId", "==", "women_farmer")
      .get()
  );
  if (wfSnap.size !== 1 || wfSnap.docs[0].id !== "tx_wf_1") {
    throw new Error(`Expected strictly 1 women_farmer tx, got ${wfSnap.size}`);
  }
  const skillSnap = await assertSucceeds(
    userADb
      .collection("users")
      .doc(STUDENT_UID)
      .collection("zoneFinancialTransactions")
      .where("userId", "==", STUDENT_UID)
      .where("zoneId", "==", "skill")
      .get()
  );
  if (skillSnap.size !== 1 || skillSnap.docs[0].id !== "tx_skill_1") {
    throw new Error(`Expected strictly 1 skill tx, got ${skillSnap.size}`);
  }
  const aeSnap = await assertSucceeds(
    userADb
      .collection("users")
      .doc(STUDENT_UID)
      .collection("zoneFinancialTransactions")
      .where("userId", "==", STUDENT_UID)
      .where("zoneId", "==", "agri_entrepreneurship")
      .get()
  );
  if (aeSnap.size !== 1 || aeSnap.docs[0].id !== "tx_ae_1") {
    throw new Error(`Expected strictly 1 agri_entrepreneurship tx, got ${aeSnap.size}`);
  }

  // 4. Mutable fields can be edited; zoneId is strictly immutable and invalid zoneIds are rejected
  await assertSucceeds(
    userADb.collection("users").doc(STUDENT_UID).collection("zoneFinancialTransactions").doc("tx_wf_1").update({
      title: "SHG Monthly Thrift + Savings",
      amount: 600,
      updatedAt: pastTime(2000),
    })
  );
  await assertFails(
    userADb.collection("users").doc(STUDENT_UID).collection("zoneFinancialTransactions").doc("tx_wf_1").update({
      zoneId: "skill",
      updatedAt: pastTime(1500),
    })
  );
  await assertFails(
    userADb.collection("users").doc(STUDENT_UID).collection("zoneFinancialTransactions").doc("tx_invalid_zone").set({
      userId: STUDENT_UID,
      zoneId: "student",
      title: "Wrong subcollection zoneId",
      amount: 100,
      type: "EXPENSE",
      category: "OTHER_ZONE_EXPENSE",
      note: "",
      dateLabel: "2026-04-07",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    userADb.collection("users").doc(STUDENT_UID).collection("zoneFinancialBudgets").doc("goal_ae_1").update({
      zoneId: "women_farmer",
      updatedAt: pastTime(1200),
    })
  );
  await assertSucceeds(
    userADb.collection("users").doc(STUDENT_UID).collection("zoneFinancialBudgets").doc("goal_ae_1").update({
      savedAmount: 8500,
      updatedAt: pastTime(1000),
    })
  );

  // 5. User B writes their own women_farmer record & CANNOT read/write/delete User A's records
  await assertSucceeds(
    userBDb.collection("users").doc(FARMER_UID).collection("zoneFinancialTransactions").doc("tx_wf_b1").set({
      userId: FARMER_UID,
      zoneId: "women_farmer",
      title: "Dairy Milk Sale",
      amount: 1400,
      type: "INCOME",
      category: "DAIRY_POULTRY_INCOME",
      note: "Cooperative payment",
      dateLabel: "2026-04-06",
      tag: "Dairy",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    userBDb.collection("users").doc(STUDENT_UID).collection("zoneFinancialTransactions").doc("tx_wf_1").get()
  );
  await assertFails(
    userBDb
      .collection("users")
      .doc(STUDENT_UID)
      .collection("zoneFinancialTransactions")
      .where("userId", "==", STUDENT_UID)
      .where("zoneId", "==", "women_farmer")
      .get()
  );
  await assertFails(
    userBDb.collection("users").doc(STUDENT_UID).collection("zoneFinancialTransactions").doc("tx_wf_1").delete()
  );
  await assertFails(
    userBDb.collection("users").doc(STUDENT_UID).collection("zoneFinancialBudgets").doc("opening_balance_women_farmer").get()
  );

  // 6. SuperAdmin & Unauthenticated guests CANNOT access or tamper with private zone financial ledgers
  await assertFails(
    adminDb.collection("users").doc(STUDENT_UID).collection("zoneFinancialTransactions").doc("tx_wf_1").get()
  );
  await assertFails(
    adminDb.collection("users").doc(STUDENT_UID).collection("zoneFinancialBudgets").doc("goal_ae_1").get()
  );
  await assertFails(
    guestDb.collection("users").doc(STUDENT_UID).collection("zoneFinancialTransactions").doc("tx_wf_1").get()
  );
  await assertFails(
    guestDb.collection("users").doc(STUDENT_UID).collection("zoneFinancialBudgets").doc("goal_ae_1").get()
  );

  // 7. Owner delete succeeds cleanly
  await assertSucceeds(
    userADb.collection("users").doc(STUDENT_UID).collection("zoneFinancialTransactions").doc("tx_skill_1").delete()
  );
  await assertSucceeds(
    userADb.collection("users").doc(STUDENT_UID).collection("zoneFinancialBudgets").doc("goal_ae_1").delete()
  );
});

test("Phase 5 — Zone-Isolated Meetings and Community Posts across all 5 zones, immutable user zoneId, and Admin legacy zone assignment", async () => {
  const ts = pastTime(6000);
  const userADb = testEnv.authenticatedContext(STUDENT_UID, {
    email: "alice@agri.edu.in",
    email_verified: true,
  }).firestore();
  const userBDb = testEnv.authenticatedContext(FARMER_UID, {
    email: "rahul@farm.in",
    email_verified: true,
  }).firestore();
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const guestDb = testEnv.unauthenticatedContext().firestore();

  // Seed legacy untagged meeting + legacy untagged community post (non-destructive legacy state)
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await db.collection("meetings").doc("legacy_meet_unassigned").set({
      title: "Legacy Orientation Meet",
      subject: "General",
      description: "Created before Phase 5 zoneId field existed",
      meetUrl: "https://meet.google.com/abc-defg-hij",
      scheduledDate: "2026-04-20",
      scheduledTime: "18:00",
      scheduledAtEpochMs: Date.now() + 86400000,
      hostName: "Founder",
      hostUid: ADMIN_UID,
      notifyStudents: true,
      published: true,
      createdAt: ts,
      updatedAt: ts,
    });
    await db.collection("communityPosts").doc("legacy_post_unassigned").set({
      authorId: STUDENT_UID,
      authorName: "Alice Sen",
      collegeGroup: "General Community",
      topic: "DOUBT",
      board: "GENERAL",
      title: "Legacy Soil pH Question",
      body: "What is the best time to collect soil samples before Kharif sowing?",
      status: "ACTIVE",
      helpfulCount: 1,
      createdAt: ts,
      updatedAt: ts,
    });
  });

  // 1. Authorized Host/Admin creates zone-specific meetings for different zones
  await assertSucceeds(
    adminDb.collection("meetings").doc("meet_student_1").set({
      title: "ICAR JRF Agronomy Doubt Session",
      subject: "Agronomy",
      description: "Live Q&A for B.Sc. Agriculture students",
      meetUrl: "https://meet.google.com/stu-dent-001",
      scheduledDate: "2026-04-25",
      scheduledTime: "19:00",
      scheduledAtEpochMs: Date.now() + 172800000,
      hostName: "Guru Ji Admin",
      hostUid: ADMIN_UID,
      notifyStudents: true,
      published: true,
      zoneId: "student",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    adminDb.collection("meetings").doc("meet_women_1").set({
      title: "SHG Mushroom Cultivation Workshop",
      subject: "Women Agri Training",
      description: "Live training for Women Farmer Zone members",
      meetUrl: "https://meet.google.com/wom-enfa-001",
      scheduledDate: "2026-04-26",
      scheduledTime: "16:00",
      scheduledAtEpochMs: Date.now() + 259200000,
      hostName: "Guru Ji Admin",
      hostUid: ADMIN_UID,
      notifyStudents: false,
      published: true,
      zoneId: "women_farmer",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    adminDb.collection("meetings").doc("meet_ae_1").set({
      title: "NABARD Agri-Startup Pitch Clinic",
      subject: "Agribusiness",
      description: "DPR & funding review for Agri-Entrepreneurship Zone",
      meetUrl: "https://meet.google.com/agr-ient-001",
      scheduledDate: "2026-04-27",
      scheduledTime: "17:00",
      scheduledAtEpochMs: Date.now() + 345600000,
      hostName: "Guru Ji Admin",
      hostUid: ADMIN_UID,
      notifyStudents: false,
      published: true,
      zoneId: "agri_entrepreneurship",
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Invalid meeting zoneId rejected; regular user cannot create or reassign meetings
  await assertFails(
    adminDb.collection("meetings").doc("meet_bad_zone").set({
      title: "Invalid Zone Meet",
      subject: "Test",
      description: "",
      meetUrl: "https://meet.google.com/bad-zone-001",
      scheduledDate: "2026-04-28",
      scheduledTime: "15:00",
      scheduledAtEpochMs: Date.now() + 400000000,
      hostName: "Guru Ji Admin",
      hostUid: ADMIN_UID,
      notifyStudents: false,
      published: true,
      zoneId: "invalid_zone",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    userADb.collection("meetings").doc("meet_student_unauthorized").set({
      title: "Unauthorized Meet",
      subject: "Test",
      description: "",
      meetUrl: "https://meet.google.com/una-utho-001",
      scheduledDate: "2026-04-28",
      scheduledTime: "15:00",
      scheduledAtEpochMs: Date.now() + 400000000,
      hostName: "Alice",
      hostUid: STUDENT_UID,
      notifyStudents: false,
      published: true,
      zoneId: "student",
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    userADb.collection("meetings").doc("legacy_meet_unassigned").update({
      zoneId: "student",
      updatedAt: pastTime(2000),
    })
  );

  // Zone-scoped Meeting query returns strictly meetings matching that zoneId
  const wfMeetsSnap = await assertSucceeds(
    guestDb
      .collection("meetings")
      .where("published", "==", true)
      .where("zoneId", "==", "women_farmer")
      .get()
  );
  if (wfMeetsSnap.size !== 1 || wfMeetsSnap.docs[0].id !== "meet_women_1") {
    throw new Error(`Expected strictly 1 women_farmer meeting, got ${wfMeetsSnap.size}`);
  }

  // Admin can safely assign a canonical zoneId to a legacy untagged meeting
  await assertSucceeds(
    adminDb.collection("meetings").doc("legacy_meet_unassigned").update({
      zoneId: "skill",
      updatedAt: pastTime(1800),
    })
  );

  // 2. Authenticated users create zone-isolated Community Posts across zones
  await assertSucceeds(
    userADb.collection("communityPosts").doc("post_student_1").set({
      authorId: STUDENT_UID,
      authorName: "Alice Sen",
      collegeGroup: "B.Sc. Agriculture — Student Circle",
      topic: "EXAM_PREP",
      board: "GENERAL",
      zoneId: "student",
      title: "Soil Science Revision Mnemonics",
      body: "Sharing my quick notes for ICAR JRF soil horizons and clay minerals.",
      status: "ACTIVE",
      helpfulCount: 0,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    userBDb.collection("communityPosts").doc("post_farmer_1").set({
      authorId: FARMER_UID,
      authorName: "Rahul Das",
      collegeGroup: "Kisan Discussion Circle",
      topic: "FARM_TALK",
      board: "GENERAL",
      zoneId: "farmer",
      title: "Boro Paddy Water Management Tip",
      body: "Alternate wetting and drying saved 20% irrigation fuel in Memari.",
      status: "ACTIVE",
      helpfulCount: 0,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    userADb.collection("communityPosts").doc("post_women_1").set({
      authorId: STUDENT_UID,
      authorName: "Alice Sen",
      collegeGroup: "Women Farmer Circle",
      topic: "FARM_TALK",
      board: "WOMEN_FARMER",
      category: "AGRI_BUSINESS",
      zoneId: "women_farmer",
      title: "SHG Bookkeeping Format",
      body: "How our village women SHG tracks monthly thrift and internal lending.",
      status: "ACTIVE",
      helpfulCount: 0,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    userBDb.collection("communityPosts").doc("post_skill_1").set({
      authorId: FARMER_UID,
      authorName: "Rahul Das",
      collegeGroup: "Skill Zone — Training Circle",
      topic: "DOUBT",
      board: "GENERAL",
      zoneId: "skill",
      title: "Soil Testing Kit Calibration Question",
      body: "Which buffer solution is best for verifying portable pH meters?",
      status: "ACTIVE",
      helpfulCount: 0,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    userADb.collection("communityPosts").doc("post_ae_1").set({
      authorId: STUDENT_UID,
      authorName: "Alice Sen",
      collegeGroup: "Agri-Startup & FPO Circle",
      topic: "NOTES_SHARE",
      board: "GENERAL",
      zoneId: "agri_entrepreneurship",
      title: "FSSAI Basic Registration Checklist for Honey Brand",
      body: "Sharing exact documents required for small-scale rural honey packaging.",
      status: "ACTIVE",
      helpfulCount: 0,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Conflicting board WOMEN_FARMER + zoneId student MUST FAIL
  await assertFails(
    userADb.collection("communityPosts").doc("post_conflict").set({
      authorId: STUDENT_UID,
      authorName: "Alice Sen",
      collegeGroup: "Women Farmer Circle",
      topic: "FARM_TALK",
      board: "WOMEN_FARMER",
      zoneId: "student",
      title: "Conflicting Zone",
      body: "WOMEN_FARMER board must only accept women_farmer zoneId.",
      status: "ACTIVE",
      helpfulCount: 0,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Regular author CANNOT mutate zoneId on update (student -> farmer blocked)
  await assertFails(
    userADb.collection("communityPosts").doc("post_student_1").update({
      zoneId: "farmer",
      updatedAt: pastTime(1500),
    })
  );
  // Regular author CAN still edit title/body normally
  await assertSucceeds(
    userADb.collection("communityPosts").doc("post_student_1").update({
      title: "Soil Science Revision Mnemonics (Updated)",
      updatedAt: pastTime(1400),
    })
  );

  // Zone-scoped Community query returns strictly matching zone posts (zero cross-zone leak)
  const stuPostsSnap = await assertSucceeds(
    guestDb
      .collection("communityPosts")
      .where("status", "==", "ACTIVE")
      .where("zoneId", "==", "student")
      .get()
  );
  if (stuPostsSnap.size !== 1 || stuPostsSnap.docs[0].id !== "post_student_1") {
    throw new Error(`Expected strictly 1 student community post, got ${stuPostsSnap.size}`);
  }
  const aePostsSnap = await assertSucceeds(
    guestDb
      .collection("communityPosts")
      .where("status", "==", "ACTIVE")
      .where("zoneId", "==", "agri_entrepreneurship")
      .get()
  );
  if (aePostsSnap.size !== 1 || aePostsSnap.docs[0].id !== "post_ae_1") {
    throw new Error(`Expected strictly 1 agri_entrepreneurship community post, got ${aePostsSnap.size}`);
  }

  // Non-admin CANNOT assign zoneId to legacy unassigned post; Admin CAN assign zoneId cleanly
  await assertFails(
    userBDb.collection("communityPosts").doc("legacy_post_unassigned").update({
      zoneId: "farmer",
      updatedAt: pastTime(1200),
    })
  );
  await assertSucceeds(
    adminDb.collection("communityPosts").doc("legacy_post_unassigned").update({
      zoneId: "farmer",
      updatedAt: pastTime(1000),
    })
  );
});

// ============================================================================
// CENTRALIZED CONTENT UPLOAD PERMISSION SYSTEM — ZERO-TRUST RBAC & AUDIT TESTS
// ============================================================================

test("Content Upload Permissions: Super Admin grants, edits, disables/revokes; Unauthorized Gmail strictly blocked", async () => {
  const superAdminDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const cmUid = "cm_student_only_701";
  const cmEmail = "student.editor@gmail.com";
  const cmDb = testEnv.authenticatedContext(cmUid, {
    email: cmEmail,
    email_verified: true,
  }).firestore();
  const unauthUid = "random_user_801";
  const unauthEmail = "random.user@gmail.com";
  const unauthDb = testEnv.authenticatedContext(unauthUid, {
    email: unauthEmail,
    email_verified: true,
  }).firestore();

  const ts = pastTime(5000);

  // 1. Unauthorized user CANNOT create a permission invite or self-bind contentManagers/{uid}
  await assertFails(
    unauthDb.collection("contentManagerInvites").doc(unauthEmail).set({
      email: unauthEmail,
      status: "ACTIVE",
      categories: { student_notes_pdf: true },
      actions: { canCreate: true, canEditOwn: true, canDeleteOwn: true, canUploadFiles: true },
      grantedByUid: unauthUid,
      grantedByEmail: unauthEmail,
      grantedAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    unauthDb.collection("contentManagers").doc(unauthUid).set({
      uid: unauthUid,
      email: unauthEmail,
      role: "CONTENT_MANAGER",
      status: "ACTIVE",
      linkedAt: ts,
      updatedAt: ts,
    })
  );

  // 2. Super Admin grants Student Notes + MCQ ONLY (canCreate & canEditOwn = true, canDeleteOwn = false)
  await assertSucceeds(
    superAdminDb.collection("contentManagerInvites").doc(cmEmail).set({
      email: cmEmail,
      displayName: "Agronomy TA",
      status: "ACTIVE",
      categories: {
        student_notes_pdf: true,
        student_mcq: true,
        student_pyq: false,
        student_videos: false,
        farmer_crop_guides: false,
      },
      actions: {
        canCreate: true,
        canEditOwn: true,
        canDeleteOwn: false,
        canUploadFiles: true,
      },
      grantedByUid: ADMIN_UID,
      grantedByEmail: ADMIN_EMAIL,
      grantedAt: ts,
      updatedAt: ts,
      revokedAt: null,
    })
  );

  // 3. Authorized CM can read ONLY their own invite doc (NOT list all invites) and bind their own UID
  await assertSucceeds(cmDb.collection("contentManagerInvites").doc(cmEmail).get());
  await assertFails(cmDb.collection("contentManagerInvites").get());
  await assertFails(unauthDb.collection("contentManagerInvites").doc(cmEmail).get());

  await assertSucceeds(
    cmDb.collection("contentManagers").doc(cmUid).set({
      uid: cmUid,
      email: cmEmail,
      displayName: "Agronomy TA",
      role: "CONTENT_MANAGER",
      status: "ACTIVE",
      linkedAt: ts,
      updatedAt: ts,
    })
  );

  // 4. CM CANNOT modify their own permissions, CANNOT become Admin, CANNOT access Settings or Private Money Manager
  await assertFails(
    cmDb.collection("contentManagerInvites").doc(cmEmail).update({
      categories: { student_notes_pdf: true, farmer_crop_guides: true },
      updatedAt: pastTime(2000),
    })
  );
  await assertFails(
    cmDb.collection("admins").doc(cmUid).set({
      email: cmEmail,
      roleTitle: "Fake Admin",
      addedBy: cmUid,
      createdAt: ts,
    })
  );
  await assertFails(
    cmDb.collection("appSettings").doc("global").set({
      whatsappNumber: "9999999999",
      supportEmail: cmEmail,
      aboutText: "Hacked",
      heroHeadline: "Hacked",
      updatedAt: ts,
    })
  );
  await assertFails(
    cmDb.collection("users").doc(STUDENT_UID).collection("studentFinancialTransactions").get()
  );

  // 5. CM CAN create & edit OWN studyMaterials (NOTES_PDF) and quizzes (MCQ)
  await assertSucceeds(
    cmDb.collection("studyMaterials").doc("cm_note_1").set({
      title: "Soil Fertility Unit 1 Notes",
      semester: 3,
      subject: "Soil Science",
      category: "NOTES_PDF",
      summary: "Verified ICAR lecture summary on soil pH and NPK cycles.",
      resourceUrl: "https://example.org/soil-unit-1.pdf",
      published: true,
      createdBy: cmUid,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    cmDb.collection("studyMaterials").doc("cm_note_1").update({
      title: "Soil Fertility Unit 1 Revised",
      updatedAt: pastTime(1500),
    })
  );
  // Delete own MUST FAIL because canDeleteOwn == false
  await assertFails(cmDb.collection("studyMaterials").doc("cm_note_1").delete());

  // Uploading PYQ or VIDEO_LECTURE or Farmer Crop Guide MUST FAIL (not in granted categories!)
  await assertFails(
    cmDb.collection("studyMaterials").doc("cm_pyq_blocked").set({
      title: "Unauthorized PYQ",
      semester: 4,
      subject: "Agronomy",
      category: "PYQ",
      summary: "Should be blocked by category rule.",
      resourceUrl: "https://example.org/pyq.pdf",
      published: true,
      createdBy: cmUid,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    cmDb.collection("farmerCropGuides").doc("cm_crop_blocked").set({
      cropName: "Rice",
      season: "KHARIF",
      topicCategory: "IRRIGATION",
      title: "Unauthorized Farmer Guide",
      summary: "Should be rejected for Student-only CM.",
      content: "Detailed irrigation schedule for paddy fields.",
      published: true,
      createdBy: cmUid,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Super Admin creates a note; CM CANNOT edit or delete Admin's note
  await assertSucceeds(
    superAdminDb.collection("studyMaterials").doc("admin_note_1").set({
      title: "Super Admin Master Note",
      semester: 1,
      subject: "Agronomy",
      category: "NOTES_PDF",
      summary: "Created by Super Admin.",
      resourceUrl: "https://example.org/admin-note.pdf",
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    cmDb.collection("studyMaterials").doc("admin_note_1").update({
      title: "Tampered by CM",
      updatedAt: pastTime(1000),
    })
  );

  // 6. Immutable Audit Logs: CM can append CREATED log for own UID, CANNOT read/update/delete audit logs; Super Admin CAN read
  await assertSucceeds(
    cmDb.collection("contentUploadAuditLogs").doc("audit_cm_1").set({
      contentTitle: "Soil Fertility Unit 1 Notes",
      categoryKey: "student_notes_pdf",
      categoryLabel: "Study Notes & PDF Uploads",
      zoneName: "Student Zone",
      collectionName: "studyMaterials",
      recordId: "cm_note_1",
      action: "CREATED",
      actorUid: cmUid,
      actorEmail: cmEmail,
      actorName: "Agronomy TA",
      details: "Uploaded via Content Upload Studio",
      createdAt: ts,
    })
  );
  await assertFails(cmDb.collection("contentUploadAuditLogs").get());
  await assertFails(cmDb.collection("contentUploadAuditLogs").doc("audit_cm_1").update({ action: "DELETED" }));
  await assertFails(cmDb.collection("contentUploadAuditLogs").doc("audit_cm_1").delete());
  await assertSucceeds(superAdminDb.collection("contentUploadAuditLogs").get());
  await assertFails(superAdminDb.collection("contentUploadAuditLogs").doc("audit_cm_1").delete());

  // 7. Unauthorized Gmail CANNOT create any content or audit logs
  await assertFails(
    unauthDb.collection("studyMaterials").doc("unauth_note_1").set({
      title: "Unauthorized Note",
      semester: 1,
      subject: "Agronomy",
      category: "NOTES_PDF",
      summary: "Must be rejected.",
      resourceUrl: "https://example.org/x.pdf",
      published: true,
      createdBy: unauthUid,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    unauthDb.collection("contentUploadAuditLogs").doc("audit_unauth_1").set({
      contentTitle: "Fake Log",
      categoryKey: "student_notes_pdf",
      categoryLabel: "Notes",
      zoneName: "Student Zone",
      collectionName: "studyMaterials",
      recordId: "x",
      action: "CREATED",
      actorUid: unauthUid,
      actorEmail: unauthEmail,
      createdAt: ts,
    })
  );
});

test("Content Upload Permissions: Multi-Category CM (Farmer, Women, Skill, Review Workflow) & Instant Revocation", async () => {
  const superAdminDb = testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  }).firestore();
  const multiUid = "cm_multi_zone_702";
  const multiEmail = "multi.coordinator@gmail.com";
  const multiDb = testEnv.authenticatedContext(multiUid, {
    email: multiEmail,
    email_verified: true,
  }).firestore();

  const ts = pastTime(5000);

  await assertSucceeds(
    superAdminDb.collection("contentManagerInvites").doc(multiEmail).set({
      email: multiEmail,
      displayName: "Zonal Coordinator",
      status: "ACTIVE",
      categories: {
        farmer_crop_guides: true,
        farmer_notices: true,
        farmer_resources: true,
        women_videos: true,
        agri_entrepreneurship_resources: true,
      },
      actions: {
        canCreate: true,
        canEditOwn: true,
        canDeleteOwn: true,
        canUploadFiles: true,
      },
      grantedByUid: ADMIN_UID,
      grantedByEmail: ADMIN_EMAIL,
      grantedAt: ts,
      updatedAt: ts,
      revokedAt: null,
    })
  );
  await assertSucceeds(
    multiDb.collection("contentManagers").doc(multiUid).set({
      uid: multiUid,
      email: multiEmail,
      displayName: "Zonal Coordinator",
      role: "CONTENT_MANAGER",
      status: "ACTIVE",
      linkedAt: ts,
      updatedAt: ts,
    })
  );

  // Farmer Crop Guide: create, edit own, delete own SUCCEED
  await assertSucceeds(
    multiDb.collection("farmerCropGuides").doc("guide_rice_ipm").set({
      cropName: "Rice",
      cropNameBn: "ধান",
      season: "KHARIF",
      topicCategory: "PEST_MANAGEMENT",
      title: "Yellow Stem Borer IPM Advisory",
      summary: "Pheromone traps and Trichogramma release schedule for Kharif rice.",
      content: "Install 5 pheromone traps per acre 20 days after transplanting and monitor egg masses.",
      resistantVarieties: "Swarna Sub-1 (flood tolerant), Lalat (stem borer tolerant)",
      published: true,
      createdBy: multiUid,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    multiDb.collection("farmerCropGuides").doc("guide_rice_ipm").update({
      summary: "Updated IPM advisory with KVK reference.",
      updatedAt: pastTime(2000),
    })
  );

  // Farmer Notice SUCCEEDS; Student Notice MUST FAIL (not granted!)
  await assertSucceeds(
    multiDb.collection("announcements").doc("notice_farmer_1").set({
      title: "Kharif Seed Distribution Notice",
      message: "Collect certified paddy seeds from block agriculture office.",
      audience: "FARMERS",
      active: true,
      createdBy: multiUid,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    multiDb.collection("announcements").doc("notice_student_blocked").set({
      title: "Unauthorized Student Notice",
      message: "Should be rejected by audience permission.",
      audience: "STUDENTS",
      active: true,
      createdBy: multiUid,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Discovered Resource: PENDING_REVIEW succeeds; self-approving APPROVED_PUBLISHED MUST FAIL!
  await assertSucceeds(
    multiDb.collection("discoveredStudyResources").doc("res_farmer_pending").set({
      title: "ICAR Kharif Water Management Bulletin",
      sourceWebsite: "ICAR",
      publicationDate: "2026-06-01",
      subjectKey: "AGRONOMY",
      topic: "Irrigation",
      category: "ICAR_RESOURCE",
      sourceUrl: "https://icar.org.in/water-management",
      dedupeKey: "https://icar.org.in/water-management|icar kharif",
      discoveryMethod: "ADMIN_SUBMITTED",
      reviewStatus: "PENDING_REVIEW",
      zoneTag: "FARMER",
      createdBy: multiUid,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    multiDb.collection("discoveredStudyResources").doc("res_self_approve_blocked").set({
      title: "Self Approved Attempt",
      sourceWebsite: "ICAR",
      publicationDate: "2026-06-01",
      subjectKey: "AGRONOMY",
      topic: "Irrigation",
      category: "ICAR_RESOURCE",
      sourceUrl: "https://icar.org.in/self-approved",
      dedupeKey: "https://icar.org.in/self-approved|attempt",
      discoveryMethod: "ADMIN_SUBMITTED",
      reviewStatus: "APPROVED_PUBLISHED",
      zoneTag: "FARMER",
      createdBy: multiUid,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Agri-Entrepreneurship skillProgram succeeds ONLY for ENTREPRENEURSHIP_BUSINESS (NOT COMPUTER_DIGITAL)
  await assertSucceeds(
    multiDb.collection("skillPrograms").doc("ae_mushroom_course").set({
      title: "Mushroom Agribusiness & FPO Packaging",
      category: "ENTREPRENEURSHIP_BUSINESS",
      targetRoles: ["FARMER", "WOMEN_FARMER"],
      provider: "MANAGE / KVK",
      description: "Step-by-step enterprise setup for oyster mushroom production and branding.",
      lessons: [{ id: "l1", title: "Market Sizing & Unit Economics", summary: "Cost & margin breakdown." }],
      published: true,
      createdBy: multiUid,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    multiDb.collection("skillPrograms").doc("skill_computer_blocked").set({
      title: "Unauthorized Computer Course",
      category: "COMPUTER_DIGITAL",
      targetRoles: ["STUDENT"],
      provider: "Generic",
      description: "Blocked because skill_programs was not granted.",
      lessons: [{ id: "l1", title: "Intro", summary: "Intro" }],
      published: true,
      createdBy: multiUid,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // INSTANT REVOCATION: Super Admin disables access → next write IMMEDIATELY FAILS
  await assertSucceeds(
    superAdminDb.collection("contentManagerInvites").doc(multiEmail).update({
      status: "DISABLED",
      revokedAt: pastTime(1500),
      updatedAt: pastTime(1500),
    })
  );
  await assertFails(
    multiDb.collection("farmerCropGuides").doc("guide_after_disable").set({
      cropName: "Wheat",
      season: "RABI",
      topicCategory: "CROP_PRODUCTION",
      title: "Post-Disable Write Attempt",
      summary: "Must fail immediately after disable.",
      content: "Should be denied by live invite status check.",
      published: true,
      createdBy: multiUid,
      createdAt: pastTime(1000),
      updatedAt: pastTime(1000),
    })
  );
  await assertFails(multiDb.collection("farmerCropGuides").doc("guide_rice_ipm").delete());
});

test("YouTube Videos (womenVideos) & Bilingual Skill Programs: FARMER/WOMEN_FARMER/BOTH audiences + bilingual metadata succeed; invalid URLs & unauthorized writes fail", async () => {
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: true }).firestore();
  const studentDb = testEnv.authenticatedContext(STUDENT_UID, { email: "alice@agri.edu.in", email_verified: true }).firestore();
  const publicDb = testEnv.unauthenticatedContext().firestore();
  const ts = pastTime(5000);

  // Admin publishes a Farmer YouTube training video (audience = FARMER)
  await assertSucceeds(
    adminDb.collection("womenVideos").doc("vid_farmer_drip_1").set({
      title: "Drip Irrigation Setup for Vegetable Farmers",
      titleBn: "সবজি চাষের জন্য ড্রিপ সেচ ব্যবস্থা",
      description: "Practical field setup of drip lines and fertigation tank.",
      descriptionBn: "ড্রিপ লাইন এবং ফার্টিগেশন ট্যাঙ্ক স্থাপনের ব্যবহারিক নির্দেশিকা।",
      category: "MODERN_FARMING",
      language: "BILINGUAL",
      youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      videoId: "dQw4w9WgXcQ",
      thumbnailUrl: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
      sourceName: "KVK Training",
      audience: "FARMER",
      skillCategory: "AGRI_SKILL_DEV",
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(publicDb.collection("womenVideos").doc("vid_farmer_drip_1").get());

  // Invalid non-YouTube URL or empty videoId MUST FAIL
  await assertFails(
    adminDb.collection("womenVideos").doc("vid_bad_url").set({
      title: "Invalid Link Video",
      category: "MODERN_FARMING",
      language: "EN",
      youtubeUrl: "https://evil.example.com/watch?v=dQw4w9WgXcQ",
      videoId: "dQw4w9WgXcQ",
      audience: "WOMEN_FARMER",
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    adminDb.collection("womenVideos").doc("vid_empty_id").set({
      title: "Playlist Missing VideoId",
      category: "MODERN_FARMING",
      language: "EN",
      youtubeUrl: "https://www.youtube.com/playlist?list=PL1234567890",
      videoId: "",
      audience: "BOTH",
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    studentDb.collection("womenVideos").doc("vid_unauth").set({
      title: "Unauthorized Video",
      category: "MODERN_FARMING",
      language: "EN",
      youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      videoId: "dQw4w9WgXcQ",
      audience: "FARMER",
      published: true,
      createdBy: STUDENT_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Admin publishes a Skill Program with full bilingual fields
  await assertSucceeds(
    adminDb.collection("skillPrograms").doc("prog_bilingual_1").set({
      title: "Organic Vermicompost Production",
      titleBn: "জৈব ভার্মিকম্পোস্ট উৎপাদন",
      category: "ORGANIC_NATURAL_FARMING",
      targetRoles: ["FARMER", "WOMEN_FARMER"],
      provider: "KVK Training",
      providerBn: "কেভিকে প্রশিক্ষণ",
      description: "Complete step-by-step vermicompost bed setup and marketing.",
      descriptionBn: "ধাপে ধাপে ভার্মিকম্পোস্ট বেড তৈরি ও বাজারজাতকরণ প্রশিক্ষণ।",
      eligibility: "Open to farmers and SHG women",
      eligibilityBn: "কৃষক এবং স্বনির্ভর গোষ্ঠীর নারীদের জন্য উন্মুক্ত",
      duration: "2 Weeks",
      durationBn: "২ সপ্তাহ",
      verifiedFees: "Free",
      verifiedFeesBn: "বিনামূল্যে",
      certificateDetails: "Completion Certificate",
      certificateDetailsBn: "সমাপ্তি শংসাপত্র",
      objectivesEn: "Build low-cost compost beds.",
      objectivesBn: "কম খরচে কম্পোস্ট বেড তৈরি করা।",
      materialsEn: "Cow dung, crop residue, Eisenia fetida earthworms.",
      materialsBn: "গোবর, ফসলের অবশিষ্টাংশ, কেঁচো।",
      trainingMethodEn: "Video demonstration + field practice.",
      trainingMethodBn: "ভিডিও প্রদর্শনী ও মাঠ পর্যায়ে অনুশীলন।",
      practicalActivitiesEn: "Prepare a 6x3 ft vermibed.",
      practicalActivitiesBn: "৬×৩ ফুট ভার্মিবেড তৈরি করুন।",
      instructionsEn: "Keep moisture around 50%.",
      instructionsBn: "আর্দ্রতা প্রায় ৫০% বজায় রাখুন।",
      completionInfoEn: "Mark all lessons complete to unlock record.",
      completionInfoBn: "সব পাঠ সম্পন্ন করলে রেকর্ড আনলক হবে।",
      lessons: [{ id: "l1", title: "Bed Setup", titleBn: "বেড তৈরি", summary: "Prepare shaded pit." }],
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(publicDb.collection("skillPrograms").doc("prog_bilingual_1").get());
});

test("Skill Seminars & Workshops (skillSeminars): Published public read, drafts Admin-only, strict HTTPS URL validation & Admin-only write", async () => {
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: true }).firestore();
  const studentDb = testEnv.authenticatedContext(STUDENT_UID, { email: "alice@agri.edu.in", email_verified: true }).firestore();
  const publicDb = testEnv.unauthenticatedContext().firestore();
  const ts = pastTime(5000);

  // Admin creates published seminar
  await assertSucceeds(
    adminDb.collection("skillSeminars").doc("sem_live_1").set({
      title: "Smart Soil Health & Precision Nutrient Workshop",
      titleBn: "স্মার্ট মাটি স্বাস্থ্য ও সুষম সার ব্যবস্থাপনা কর্মশালা",
      description: "Live interactive workshop for agriculture students and farmers.",
      descriptionBn: "কৃষি শিক্ষার্থী ও কৃষকদের জন্য লাইভ কর্মশালা।",
      posterUrl: "https://example.org/poster.jpg",
      targetAudiences: ["AGRICULTURE_STUDENTS", "FARMERS", "WOMEN_FARMER"],
      category: "WORKSHOP",
      eventDate: "2026-12-20",
      eventTime: "10:30 AM IST",
      venueOrPlatform: "Google Meet + KVK Hall",
      mode: "HYBRID",
      organizer: "Guru Ji Vision Agri Network",
      speaker: "Dr. S. Mondal",
      registrationUrl: "https://forms.gle/example123",
      youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      meetingUrl: "https://meet.google.com/abc-defg-hij",
      contactDetails: "help@example.org",
      additionalInfo: "Free participation certificate for attendees.",
      status: "UPCOMING",
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Admin creates unpublished draft seminar
  await assertSucceeds(
    adminDb.collection("skillSeminars").doc("sem_draft_1").set({
      title: "Internal Draft Seminar",
      description: "Not yet published to public users.",
      targetAudiences: ["EVERYONE"],
      category: "SEMINAR",
      mode: "ONLINE",
      status: "UPCOMING",
      published: false,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Public CAN read published seminar, CANNOT read draft seminar
  await assertSucceeds(publicDb.collection("skillSeminars").doc("sem_live_1").get());
  await assertFails(publicDb.collection("skillSeminars").doc("sem_draft_1").get());
  await assertSucceeds(adminDb.collection("skillSeminars").doc("sem_draft_1").get());

  // Non-HTTPS javascript: URL MUST FAIL
  await assertFails(
    adminDb.collection("skillSeminars").doc("sem_xss_blocked").set({
      title: "Bad URL Seminar",
      description: "Should fail javascript URL check.",
      targetAudiences: ["EVERYONE"],
      category: "SEMINAR",
      mode: "ONLINE",
      registrationUrl: "javascript:alert(1)",
      status: "UPCOMING",
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Student CANNOT create or update seminars
  await assertFails(
    studentDb.collection("skillSeminars").doc("sem_student_blocked").set({
      title: "Unauthorized Student Seminar",
      description: "Must be blocked.",
      targetAudiences: ["AGRICULTURE_STUDENTS"],
      category: "SEMINAR",
      mode: "ONLINE",
      status: "UPCOMING",
      published: true,
      createdBy: STUDENT_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertFails(
    studentDb.collection("skillSeminars").doc("sem_live_1").update({
      title: "Tampered Seminar",
      updatedAt: pastTime(1000),
    })
  );
});

test("Student Competitive Examinations: Private answer keys locked until release, private WhatsApp PII isolated, single-submission lock & anti-tampering enforced", async () => {
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: true }).firestore();
  const studentADb = testEnv.authenticatedContext(STUDENT_UID, { email: "alice@agri.edu.in", email_verified: true }).firestore();
  const studentBDb = testEnv.authenticatedContext(FARMER_UID, { email: "bob@agri.edu.in", email_verified: true }).firestore();
  const guestDb = testEnv.unauthenticatedContext().firestore();
  const ts = pastTime(6000);

  // 1. Admin creates competitive exam (resultsReleased = false)
  await assertSucceeds(
    adminDb.collection("competitiveExams").doc("exam_ibps_afo_1").set({
      title: "IBPS AFO Practice Test #1",
      titleBn: "IBPS AFO অনুশীলন পরীক্ষা #১",
      examCategory: "IBPS_AFO",
      description: "Independent practice test covering Agronomy & Soil Science.",
      instructions: "Read every question carefully.",
      durationMinutes: 60,
      negativeMarkingEnabled: true,
      negativeMarkPerWrong: 0.25,
      resultReleaseMode: "ADMIN_RELEASE",
      resultsReleased: false,
      status: "LIVE",
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 2. Admin creates MCQ + Descriptive questions (no answer keys in public doc)
  await assertSucceeds(
    adminDb.collection("competitiveExamQuestions").doc("q_mcq_1").set({
      examId: "exam_ibps_afo_1",
      questionType: "MCQ",
      orderIndex: 1,
      subject: "Soil Science",
      questionText: "Optimal soil pH range for most field crops is:",
      options: ["4.0 - 4.5", "6.0 - 7.5", "8.5 - 9.5", "3.0 - 3.5"],
      marks: 2,
      wordLimit: 0,
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );
  await assertSucceeds(
    adminDb.collection("competitiveExamQuestions").doc("q_desc_1").set({
      examId: "exam_ibps_afo_1",
      questionType: "DESCRIPTIVE",
      orderIndex: 2,
      subject: "Agronomy",
      questionText: "Explain Integrated Nutrient Management (INM) in rice-wheat cropping system.",
      options: [],
      marks: 10,
      wordLimit: 250,
      published: true,
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // 3. Admin creates PRIVATE answer keys
  await assertSucceeds(
    adminDb.collection("competitiveExamAnswerKeys").doc("q_mcq_1").set({
      examId: "exam_ibps_afo_1",
      questionId: "q_mcq_1",
      questionType: "MCQ",
      correctIndex: 1,
      explanation: "Most field crops prefer near-neutral pH (6.0-7.5).",
      modelAnswer: "",
      createdBy: ADMIN_UID,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Public can read published exam & questions, but students CANNOT read private answer keys before release!
  await assertSucceeds(guestDb.collection("competitiveExams").doc("exam_ibps_afo_1").get());
  await assertSucceeds(guestDb.collection("competitiveExamQuestions").doc("q_mcq_1").get());
  await assertFails(studentADb.collection("competitiveExamAnswerKeys").doc("q_mcq_1").get());
  await assertFails(guestDb.collection("competitiveExamAnswerKeys").doc("q_mcq_1").get());
  await assertSucceeds(adminDb.collection("competitiveExamAnswerKeys").doc("q_mcq_1").get());

  // 4. Student A registers with validated WhatsApp number & explicit consent
  const regId = `exam_ibps_afo_1__${STUDENT_UID}`;
  await assertSucceeds(
    studentADb.collection("competitiveExamRegistrations").doc(regId).set({
      examId: "exam_ibps_afo_1",
      userId: STUDENT_UID,
      studentName: "Alice Roy",
      whatsappNumber: "+919876543210",
      email: "alice@agri.edu.in",
      institution: "BCKV Mohanpur",
      examCategory: "IBPS_AFO",
      consentAccepted: true,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Invalid WhatsApp number or missing consent MUST FAIL
  await assertFails(
    studentBDb.collection("competitiveExamRegistrations").doc(`exam_ibps_afo_1__${FARMER_UID}`).set({
      examId: "exam_ibps_afo_1",
      userId: FARMER_UID,
      studentName: "Bob Sen",
      whatsappNumber: "12345",
      examCategory: "IBPS_AFO",
      consentAccepted: true,
      createdAt: ts,
      updatedAt: ts,
    })
  );

  // Private PII isolation: Student A & Admin can read regId; Student B & Guest are STRICTLY DENIED
  await assertSucceeds(studentADb.collection("competitiveExamRegistrations").doc(regId).get());
  await assertSucceeds(adminDb.collection("competitiveExamRegistrations").doc(regId).get());
  await assertFails(studentBDb.collection("competitiveExamRegistrations").doc(regId).get());
  await assertFails(guestDb.collection("competitiveExamRegistrations").doc(regId).get());

  // 5. Student A creates an IN_PROGRESS attempt (zero descriptive marks/feedback)
  const attemptId = `exam_ibps_afo_1__${STUDENT_UID}`;
  const attemptBase = {
    examId: "exam_ibps_afo_1",
    userId: STUDENT_UID,
    studentName: "Alice Roy",
    examCategory: "IBPS_AFO",
    status: "IN_PROGRESS",
    mcqAnswers: { q_mcq_1: 1 },
    descriptiveAnswers: { q_desc_1: "Combining organic manure, biofertilizers, and balanced NPK." },
    timeTakenSec: 180,
    mcqTotalMarks: 2,
    mcqObtainedMarks: 0,
    mcqCorrect: 0,
    mcqIncorrect: 0,
    mcqUnanswered: 1,
    descriptiveTotalMarks: 10,
    descriptiveObtainedMarks: 0,
    descriptiveScores: {},
    totalMarks: 12,
    totalObtainedMarks: 0,
    percentage: 0,
    evaluationStatus: "PENDING",
    examinerFeedback: "",
    resultPublished: false,
    createdAt: ts,
    updatedAt: ts,
  };
  await assertSucceeds(studentADb.collection("competitiveExamAttempts").doc(attemptId).set(attemptBase));

  // Student A CANNOT tamper with descriptive marks or self-publish result!
  await assertFails(
    studentADb.collection("competitiveExamAttempts").doc(attemptId).update({
      descriptiveObtainedMarks: 10,
      descriptiveScores: { q_desc_1: 10 },
      resultPublished: true,
      updatedAt: pastTime(4000),
    })
  );

  // Student A submits attempt (status -> SUBMITTED)
  await assertSucceeds(
    studentADb.collection("competitiveExamAttempts").doc(attemptId).update({
      status: "SUBMITTED",
      submittedAt: pastTime(3500),
      updatedAt: pastTime(3500),
    })
  );

  // SINGLE-SUBMISSION LOCK: Student A CANNOT edit attempt after SUBMITTED!
  await assertFails(
    studentADb.collection("competitiveExamAttempts").doc(attemptId).update({
      mcqAnswers: { q_mcq_1: 2 },
      updatedAt: pastTime(3000),
    })
  );

  // Other student B CANNOT read Student A's attempt
  await assertFails(studentBDb.collection("competitiveExamAttempts").doc(attemptId).get());

  // 6. Admin evaluates MCQ + Descriptive answers & publishes result
  await assertSucceeds(
    adminDb.collection("competitiveExamAttempts").doc(attemptId).update({
      mcqObtainedMarks: 2,
      mcqCorrect: 1,
      mcqIncorrect: 0,
      mcqUnanswered: 0,
      descriptiveObtainedMarks: 8,
      descriptiveScores: { q_desc_1: 8 },
      totalObtainedMarks: 10,
      percentage: 83.33,
      evaluationStatus: "PUBLISHED",
      examinerFeedback: "Clear explanation of INM principles.",
      resultPublished: true,
      evaluatedBy: ADMIN_UID,
      updatedAt: pastTime(2000),
    })
  );

  // 7. Admin releases exam answer keys -> Student A can now read answer key; Guest still denied!
  await assertSucceeds(
    adminDb.collection("competitiveExams").doc("exam_ibps_afo_1").update({
      resultsReleased: true,
      updatedAt: pastTime(1500),
    })
  );
  await assertSucceeds(studentADb.collection("competitiveExamAnswerKeys").doc("q_mcq_1").get());
  await assertFails(guestDb.collection("competitiveExamAnswerKeys").doc("q_mcq_1").get());
});

test("Full-Field Write Stress Test: studyMaterials, skillPrograms, agricultureSchemes, nearbyServiceListings stay well below 1000-expression limit", async () => {
  const adminDb = testEnv.authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: true }).firestore();
  const cmUid = "cm_stress_user_1";
  const cmEmail = "cmstress@gmail.com";
  const cmDb = testEnv.authenticatedContext(cmUid, { email: cmEmail, email_verified: true }).firestore();
  const ts = pastTime(5000);
  const ts2 = pastTime(1500);

  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await db.collection("contentManagerInvites").doc(cmEmail).set({
      email: cmEmail,
      status: "ACTIVE",
      categories: { student_videos: true, skill_programs: true },
      actions: { canCreate: true, canEditOwn: true, canDeleteOwn: true, canUploadFiles: true },
      grantedByUid: ADMIN_UID,
      grantedByEmail: ADMIN_EMAIL,
      grantedAt: ts,
      updatedAt: ts,
    });
    await db.collection("contentManagers").doc(cmUid).set({
      uid: cmUid,
      email: cmEmail,
      role: "CONTENT_MANAGER",
      status: "ACTIVE",
      linkedAt: ts,
      updatedAt: ts,
    });
  });

  // 1. Full-field studyMaterials (Admin + CM create & CM update)
  const fullMat = {
    title: "Full Material", titleBn: "পূর্ণ উপকরণ", semester: 3, subject: "Agronomy", subjectKey: "AGRONOMY", topic: "Rice",
    category: "VIDEO_LECTURE", summary: "Detailed summary text", summaryBn: "বিস্তারিত সারাংশ", contentText: "Body text", contentTextBn: "বাংলা লেখা",
    sourceName: "ICAR", sourceUrl: "https://icar.org.in", referenceCitation: "ICAR 2025", lastUpdatedDate: "2026-01-01",
    downloadPermitted: true, contentOrigin: "OFFICIAL_PUBLICATION", examTags: ["ICAR"], popularityScore: 10, verifiedForAi: true,
    language: "BILINGUAL", youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", youtubeVideoId: "dQw4w9WgXcQ", thumbnailUrl: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
    examCategory: "IBPS_AFO", examYear: "2025", answerKeyUrl: "https://icar.org.in/key", pyqOrigin: "OFFICIAL_PYQ", fileName: "a.pdf", fileType: "PDF",
    resourceUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", published: true, createdBy: cmUid, createdAt: ts, updatedAt: ts,
  };
  await assertSucceeds(cmDb.collection("studyMaterials").doc("cm_full_mat").set(fullMat));
  await assertSucceeds(cmDb.collection("studyMaterials").doc("cm_full_mat").update({ title: "Updated Video", updatedAt: ts2 }));

  // 2. Full-field bilingual skillPrograms (CM create & CM update)
  await assertSucceeds(cmDb.collection("skillPrograms").doc("cm_full_skill").set({
    title: "Full Skill", titleBn: "দক্ষতা", category: "AGRI_SKILL_DEV", targetRoles: ["EVERYONE"], provider: "ICAR", providerBn: "আইসিএআর",
    description: "Full description here", descriptionBn: "বিস্তারিত", eligibility: "All", eligibilityBn: "সবাই", duration: "4 weeks", durationBn: "৪ সপ্তাহ",
    verifiedFees: "Free", verifiedFeesBn: "বিনামূল্যে", certificateDetails: "Yes", certificateDetailsBn: "হ্যাঁ",
    objectivesEn: "Obj", objectivesBn: "উদ্দেশ্য", materialsEn: "Mat", materialsBn: "উপকরণ", trainingMethodEn: "M", trainingMethodBn: "পদ্ধতি",
    practicalActivitiesEn: "P", practicalActivitiesBn: "ব্যবহারিক", instructionsEn: "I", instructionsBn: "নির্দেশ", completionInfoEn: "C", completionInfoBn: "সমাপ্তি",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", courseUrl: "https://icar.org.in", pdfUrl: "https://icar.org.in/a.pdf",
    applicationUrl: "https://icar.org.in/apply", officialSourceUrl: "https://icar.org.in", certificateUrl: "https://icar.org.in/cert",
    lessons: [{ id: "l1", title: "L1", titleBn: "পাঠ ১" }], published: true, createdBy: cmUid, createdAt: ts, updatedAt: ts,
  }));
  await assertSucceeds(cmDb.collection("skillPrograms").doc("cm_full_skill").update({ title: "Updated Skill", updatedAt: ts2 }));

  // 3. Full-field agricultureSchemes (Admin create & update)
  await assertSucceeds(adminDb.collection("agricultureSchemes").doc("full_scheme").set({
    schemeSlug: "pm-kisan", name: "PM KISAN", nameBn: "পিএম কিষান", category: "FINANCIAL_ASSISTANCE", secondaryCategories: ["WOMEN_FARMER"],
    womenFarmerEligible: true, govtLevel: "CENTRAL", applicableState: "All India", applicableRegion: "All", applicableRegionBn: "সর্বভারত",
    applicableDistricts: ["All"], purpose: "Income support", purposeBn: "আয় সহায়তা", benefits: "Rs 6000", benefitsBn: "৬০০০ টাকা",
    eligibleCategories: "All", eligibleCategoriesBn: "সব", landholding: "Any", landholdingBn: "যেকোনো", tenantFarmers: "Check", tenantFarmersBn: "দেখুন",
    womenFarmers: "Eligible", womenFarmersBn: "যোগ্য", ageLimit: "18+", ageLimitBn: "১৮+", incomeLimit: "Tax", incomeLimitBn: "কর",
    residency: "India", residencyBn: "ভারত", whoCanApply: ["Farmers"], whoCanApplyBn: ["কৃষক"], whoCannotApply: ["Taxpayers"], whoCannotApplyBn: ["করদাতা"],
    requiredDocuments: ["Aadhaar"], applicationProcess: "Online", applicationProcessBn: "অনলাইন", officialPortalUrl: "https://pmkisan.gov.in",
    offlineProcess: "CSC", offlineProcessBn: "সিএসসি", department: "MoA", departmentBn: "কৃষি", helpline: "155261", helplineBn: "১৫৫২৬১", helplineTel: "155261",
    deadline: "Open", deadlineBn: "খোলা", status: "ACTIVE", lastVerifiedDate: "2026-01-01", officialSourceUrl: "https://pmkisan.gov.in",
    officialSourceName: "PM KISAN", lastUpdateNote: "Verified", published: true, createdBy: ADMIN_UID, createdAt: ts, updatedAt: ts,
  }));
  await assertSucceeds(adminDb.collection("agricultureSchemes").doc("full_scheme").update({ lastUpdateNote: "Re-verified", updatedAt: ts2 }));

  // 4. Full-field nearbyServiceListings (Admin create & update)
  await assertSucceeds(adminDb.collection("nearbyServiceListings").doc("full_nearby").set({
    name: "Kisan Shop", nameBn: "কিষান দোকান", ownerName: "Ram", category: "SEED_SHOP", categories: ["SEED_SHOP"], address: "Main Road 1",
    area: "Town", locality: "Market", district: "Nadia", state: "West Bengal", pinCode: "741235", phone: "9876543210", website: "https://example.org",
    openingHours: "9-6", notes: "Seeds", lat: 23.0, lng: 88.5, dataSource: "ADMIN", verificationStatus: "ADMIN_VERIFIED", approvalStatus: "APPROVED",
    publicationStatus: "PUBLISHED", published: true, isArchived: false, submittedBy: ADMIN_UID, submittedByName: "Admin", updatedBy: ADMIN_UID,
    updatedByName: "Admin", verifiedBy: ADMIN_UID, lastVerifiedDate: "2026-01-01", createdAt: ts, updatedAt: ts,
  }));
  await assertSucceeds(adminDb.collection("nearbyServiceListings").doc("full_nearby").update({ notes: "Updated", updatedAt: ts2 }));
});















