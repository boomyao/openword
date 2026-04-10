import { expect, test } from "bun:test";

import {
  getCorpusPageCountReference,
  getCorpusSampleId,
  WPS_REFERENCE_PAGE_COUNTS,
} from "./page-count-references";

test("getCorpusSampleId keeps the stable corpus prefix for docx samples", () => {
  expect(getCorpusSampleId("corpus-gov-001-admin-inspection-format.docx")).toBe("corpus-gov-001");
  expect(getCorpusSampleId("/tmp/corpus-openxmlsdk-041-picture-srcrect-crop.docx")).toBe("corpus-openxmlsdk-041");
  expect(getCorpusSampleId("/tmp/corpus-python-docx-014-nested-tables.docx")).toBe("corpus-python-docx-014");
});

test("getCorpusPageCountReference resolves the checked-in WPS phase1 page counts", () => {
  const phase1 = getCorpusPageCountReference("corpus/phase1");

  expect(phase1).toBe(WPS_REFERENCE_PAGE_COUNTS.phase1);
  expect(phase1).toHaveProperty("corpus-bid-002", 83);
  expect(phase1).toHaveProperty("corpus-gov-001", 23);
  expect(Object.keys(phase1 ?? {})).toHaveLength(16);
});

test("getCorpusPageCountReference resolves the checked-in WPS page counts for phases 2 through 50", () => {
  const phase2 = getCorpusPageCountReference("corpus/phase2");
  const phase3 = getCorpusPageCountReference("corpus/phase3");
  const phase4 = getCorpusPageCountReference("corpus/phase4");
  const phase5 = getCorpusPageCountReference("corpus/phase5");
  const phase6 = getCorpusPageCountReference("corpus/phase6");
  const phase7 = getCorpusPageCountReference("corpus/phase7");
  const phase8 = getCorpusPageCountReference("corpus/phase8");
  const phase9 = getCorpusPageCountReference("corpus/phase9");
  const phase10 = getCorpusPageCountReference("corpus/phase10");
  const phase11 = getCorpusPageCountReference("corpus/phase11");
  const phase12 = getCorpusPageCountReference("corpus/phase12");
  const phase13 = getCorpusPageCountReference("corpus/phase13");
  const phase14 = getCorpusPageCountReference("corpus/phase14");
  const phase15 = getCorpusPageCountReference("corpus/phase15");
  const phase16 = getCorpusPageCountReference("corpus/phase16");
  const phase17 = getCorpusPageCountReference("corpus/phase17");
  const phase18 = getCorpusPageCountReference("corpus/phase18");
  const phase19 = getCorpusPageCountReference("corpus/phase19");
  const phase20 = getCorpusPageCountReference("corpus/phase20");
  const phase21 = getCorpusPageCountReference("corpus/phase21");
  const phase22 = getCorpusPageCountReference("corpus/phase22");
  const phase23 = getCorpusPageCountReference("corpus/phase23");
  const phase24 = getCorpusPageCountReference("corpus/phase24");
  const phase25 = getCorpusPageCountReference("corpus/phase25");
  const phase26 = getCorpusPageCountReference("corpus/phase26");
  const phase27 = getCorpusPageCountReference("corpus/phase27");
  const phase28 = getCorpusPageCountReference("corpus/phase28");
  const phase29 = getCorpusPageCountReference("corpus/phase29");
  const phase30 = getCorpusPageCountReference("corpus/phase30");
  const phase31 = getCorpusPageCountReference("corpus/phase31");
  const phase32 = getCorpusPageCountReference("corpus/phase32");
  const phase33 = getCorpusPageCountReference("corpus/phase33");
  const phase34 = getCorpusPageCountReference("corpus/phase34");
  const phase35 = getCorpusPageCountReference("corpus/phase35");
  const phase36 = getCorpusPageCountReference("corpus/phase36");
  const phase37 = getCorpusPageCountReference("corpus/phase37");
  const phase38 = getCorpusPageCountReference("corpus/phase38");
  const phase39 = getCorpusPageCountReference("corpus/phase39");
  const phase40 = getCorpusPageCountReference("corpus/phase40");
  const phase41 = getCorpusPageCountReference("corpus/phase41");
  const phase42 = getCorpusPageCountReference("corpus/phase42");
  const phase43 = getCorpusPageCountReference("corpus/phase43");
  const phase44 = getCorpusPageCountReference("corpus/phase44");
  const phase45 = getCorpusPageCountReference("corpus/phase45");
  const phase46 = getCorpusPageCountReference("corpus/phase46");
  const phase47 = getCorpusPageCountReference("corpus/phase47");
  const phase48 = getCorpusPageCountReference("corpus/phase48");
  const phase49 = getCorpusPageCountReference("corpus/phase49");
  const phase50 = getCorpusPageCountReference("corpus/phase50");

  expect(phase2).toBe(WPS_REFERENCE_PAGE_COUNTS.phase2);
  expect(phase2).toHaveProperty("corpus-gov-008", 50);
  expect(Object.keys(phase2 ?? {})).toHaveLength(10);

  expect(phase3).toBe(WPS_REFERENCE_PAGE_COUNTS.phase3);
  expect(phase3).toHaveProperty("corpus-openxmlsdk-004", 19);
  expect(Object.keys(phase3 ?? {})).toHaveLength(8);

  expect(phase4).toBe(WPS_REFERENCE_PAGE_COUNTS.phase4);
  expect(phase4).toHaveProperty("corpus-openxmlsdk-015", 10);
  expect(Object.keys(phase4 ?? {})).toHaveLength(12);

  expect(phase5).toBe(WPS_REFERENCE_PAGE_COUNTS.phase5);
  expect(phase5).toHaveProperty("corpus-openxmlsdk-030", 2);
  expect(Object.keys(phase5 ?? {})).toHaveLength(11);

  expect(phase6).toBe(WPS_REFERENCE_PAGE_COUNTS.phase6);
  expect(phase6).toHaveProperty("corpus-openxmlsdk-036", 23);
  expect(Object.keys(phase6 ?? {})).toHaveLength(12);

  expect(phase7).toBe(WPS_REFERENCE_PAGE_COUNTS.phase7);
  expect(phase7).toHaveProperty("corpus-openxmlsdk-054", 120);
  expect(Object.keys(phase7 ?? {})).toHaveLength(15);

  expect(phase8).toBe(WPS_REFERENCE_PAGE_COUNTS.phase8);
  expect(phase8).toHaveProperty("corpus-gov-017", 17);
  expect(phase8).toHaveProperty("corpus-openxmlsdk-061", 1);
  expect(Object.keys(phase8 ?? {})).toHaveLength(15);

  expect(phase9).toBe(WPS_REFERENCE_PAGE_COUNTS.phase9);
  expect(phase9).toHaveProperty("corpus-gov-019", 4);
  expect(phase9).toHaveProperty("corpus-python-docx-063", 1);
  expect(Object.keys(phase9 ?? {})).toHaveLength(8);

  expect(phase10).toBe(WPS_REFERENCE_PAGE_COUNTS.phase10);
  expect(phase10).toHaveProperty("corpus-court-003", 6);
  expect(phase10).toHaveProperty("corpus-court-008", 19);
  expect(phase10).toHaveProperty("corpus-openxmlsdk-068", 1);
  expect(Object.keys(phase10 ?? {})).toHaveLength(8);

  expect(phase11).toBe(WPS_REFERENCE_PAGE_COUNTS.phase11);
  expect(phase11).toHaveProperty("corpus-poi-072", 24);
  expect(phase11).toHaveProperty("corpus-openxmlsdk-076", 7);
  expect(phase11).toHaveProperty("corpus-docx4j-078", 1);
  expect(Object.keys(phase11 ?? {})).toHaveLength(8);

  expect(phase12).toBe(WPS_REFERENCE_PAGE_COUNTS.phase12);
  expect(phase12).toHaveProperty("corpus-docx4j-079", 4);
  expect(phase12).toHaveProperty("corpus-docx4j-080", 2);
  expect(phase12).toHaveProperty("corpus-poi-081", 186);
  expect(Object.keys(phase12 ?? {})).toHaveLength(8);

  expect(phase13).toBe(WPS_REFERENCE_PAGE_COUNTS.phase13);
  expect(phase13).toHaveProperty("corpus-poi-087", 1);
  expect(phase13).toHaveProperty("corpus-poi-090", 14);
  expect(phase13).toHaveProperty("corpus-python-docx-094", 1);
  expect(Object.keys(phase13 ?? {})).toHaveLength(8);

  expect(phase14).toBe(WPS_REFERENCE_PAGE_COUNTS.phase14);
  expect(phase14).toHaveProperty("corpus-openxmlsdk-095", 23);
  expect(phase14).toHaveProperty("corpus-openxmlsdk-102", 1);
  expect(phase14).toHaveProperty("corpus-poi-101", 2);
  expect(Object.keys(phase14 ?? {})).toHaveLength(8);

  expect(phase15).toBe(WPS_REFERENCE_PAGE_COUNTS.phase15);
  expect(phase15).toHaveProperty("corpus-docxpresso-104", 2);
  expect(phase15).toHaveProperty("corpus-aop-106", 2);
  expect(phase15).toHaveProperty("corpus-duxbury-110", 2);
  expect(Object.keys(phase15 ?? {})).toHaveLength(8);

  expect(phase16).toBe(WPS_REFERENCE_PAGE_COUNTS.phase16);
  expect(phase16).toHaveProperty("corpus-docx4j-111", 2);
  expect(phase16).toHaveProperty("corpus-openxmlsdk-112", 7);
  expect(phase16).toHaveProperty("corpus-poi-115", 1);
  expect(Object.keys(phase16 ?? {})).toHaveLength(7);

  expect(phase17).toBe(WPS_REFERENCE_PAGE_COUNTS.phase17);
  expect(phase17).toHaveProperty("corpus-public-119", 1);
  expect(phase17).toHaveProperty("corpus-public-122", 1);
  expect(phase17).toHaveProperty("corpus-poi-124", 1);
  expect(Object.keys(phase17 ?? {})).toHaveLength(6);

  expect(phase18).toBe(WPS_REFERENCE_PAGE_COUNTS.phase18);
  expect(phase18).toHaveProperty("corpus-aspose-129", 49);
  expect(phase18).toHaveProperty("corpus-docx4j-131", 1);
  expect(phase18).toHaveProperty("corpus-python-docx-132", 1);
  expect(Object.keys(phase18 ?? {})).toHaveLength(8);

  expect(phase19).toBe(WPS_REFERENCE_PAGE_COUNTS.phase19);
  expect(phase19).toHaveProperty("corpus-onlyoffice-143", 1);
  expect(phase19).toHaveProperty("corpus-onlyoffice-144", 8);
  expect(phase19).toHaveProperty("corpus-libreoffice-143", 2);
  expect(phase19).toHaveProperty("corpus-libreoffice-147", 9);
  expect(phase19).toHaveProperty("corpus-libreoffice-148", 6);
  expect(phase19).toHaveProperty("corpus-libreoffice-155", 3);
  expect(phase19).toHaveProperty("corpus-libreoffice-160", 1);
  expect(Object.keys(phase19 ?? {})).toHaveLength(20);

  expect(phase20).toBe(WPS_REFERENCE_PAGE_COUNTS.phase20);
  expect(phase20).toHaveProperty("corpus-libreoffice-161", 1);
  expect(phase20).toHaveProperty("corpus-libreoffice-162", 1);
  expect(phase20).toHaveProperty("corpus-libreoffice-171", 2);
  expect(phase20).toHaveProperty("corpus-libreoffice-175", 1);
  expect(Object.keys(phase20 ?? {})).toHaveLength(15);

  expect(phase21).toBe(WPS_REFERENCE_PAGE_COUNTS.phase21);
  expect(phase21).toHaveProperty("corpus-libreoffice-176", 1);
  expect(phase21).toHaveProperty("corpus-libreoffice-185", 3);
  expect(phase21).toHaveProperty("corpus-libreoffice-190", 2);
  expect(phase21).toHaveProperty("corpus-libreoffice-193", 1);
  expect(Object.keys(phase21 ?? {})).toHaveLength(18);

  expect(phase22).toBe(WPS_REFERENCE_PAGE_COUNTS.phase22);
  expect(phase22).toHaveProperty("corpus-libreoffice-194", 1);
  expect(phase22).toHaveProperty("corpus-libreoffice-204", 4);
  expect(phase22).toHaveProperty("corpus-libreoffice-206", 15);
  expect(phase22).toHaveProperty("corpus-libreoffice-208", 2);
  expect(Object.keys(phase22 ?? {})).toHaveLength(15);

  expect(phase23).toBe(WPS_REFERENCE_PAGE_COUNTS.phase23);
  expect(phase23).toHaveProperty("corpus-libreoffice-214", 2);
  expect(Object.keys(phase23 ?? {})).toHaveLength(15);

  expect(phase24).toBe(WPS_REFERENCE_PAGE_COUNTS.phase24);
  expect(phase24).toHaveProperty("corpus-libreoffice-229", 2);
  expect(phase24).toHaveProperty("corpus-libreoffice-233", 3);
  expect(Object.keys(phase24 ?? {})).toHaveLength(15);

  expect(phase25).toBe(WPS_REFERENCE_PAGE_COUNTS.phase25);
  expect(phase25).toHaveProperty("corpus-libreoffice-248", 3);
  expect(phase25).toHaveProperty("corpus-libreoffice-250", 4);
  expect(Object.keys(phase25 ?? {})).toHaveLength(15);

  expect(phase26).toBe(WPS_REFERENCE_PAGE_COUNTS.phase26);
  expect(phase26).toHaveProperty("corpus-libreoffice-256", 2);
  expect(Object.keys(phase26 ?? {})).toHaveLength(15);

  expect(phase27).toBe(WPS_REFERENCE_PAGE_COUNTS.phase27);
  expect(phase27).toHaveProperty("corpus-libreoffice-269", 5);
  expect(phase27).toHaveProperty("corpus-libreoffice-277", 3);
  expect(Object.keys(phase27 ?? {})).toHaveLength(15);

  expect(phase28).toBe(WPS_REFERENCE_PAGE_COUNTS.phase28);
  expect(phase28).toHaveProperty("corpus-libreoffice-293", 2);
  expect(phase28).toHaveProperty("corpus-libreoffice-296", 2);
  expect(Object.keys(phase28 ?? {})).toHaveLength(15);

  expect(phase29).toBe(WPS_REFERENCE_PAGE_COUNTS.phase29);
  expect(phase29).toHaveProperty("corpus-libreoffice-300", 4);
  expect(Object.keys(phase29 ?? {})).toHaveLength(14);

  expect(phase30).toBe(WPS_REFERENCE_PAGE_COUNTS.phase30);
  expect(phase30).toHaveProperty("corpus-libreoffice-319", 5);
  expect(phase30).toHaveProperty("corpus-libreoffice-326", 2);
  expect(Object.keys(phase30 ?? {})).toHaveLength(15);

  expect(phase31).toBe(WPS_REFERENCE_PAGE_COUNTS.phase31);
  expect(phase31).toHaveProperty("corpus-libreoffice-329", 1);
  expect(phase31).toHaveProperty("corpus-libreoffice-343", 1);
  expect(Object.keys(phase31 ?? {})).toHaveLength(15);

  expect(phase32).toBe(WPS_REFERENCE_PAGE_COUNTS.phase32);
  expect(phase32).toHaveProperty("corpus-libreoffice-344", 2);
  expect(phase32).toHaveProperty("corpus-libreoffice-355", 3);
  expect(phase32).toHaveProperty("corpus-libreoffice-356", 3);
  expect(Object.keys(phase32 ?? {})).toHaveLength(15);

  expect(phase33).toBe(WPS_REFERENCE_PAGE_COUNTS.phase33);
  expect(phase33).toHaveProperty("corpus-libreoffice-359", 1);
  expect(phase33).toHaveProperty("corpus-libreoffice-373", 1);
  expect(Object.keys(phase33 ?? {})).toHaveLength(15);

  expect(phase34).toBe(WPS_REFERENCE_PAGE_COUNTS.phase34);
  expect(phase34).toHaveProperty("corpus-libreoffice-376", 2);
  expect(phase34).toHaveProperty("corpus-libreoffice-388", 1);
  expect(Object.keys(phase34 ?? {})).toHaveLength(15);

  expect(phase35).toBe(WPS_REFERENCE_PAGE_COUNTS.phase35);
  expect(phase35).toHaveProperty("corpus-libreoffice-392", 2);
  expect(Object.keys(phase35 ?? {})).toHaveLength(14);

  expect(phase36).toBe(WPS_REFERENCE_PAGE_COUNTS.phase36);
  expect(phase36).toHaveProperty("corpus-libreoffice-404", 1);
  expect(phase36).toHaveProperty("corpus-libreoffice-418", 1);
  expect(Object.keys(phase36 ?? {})).toHaveLength(15);

  expect(phase37).toBe(WPS_REFERENCE_PAGE_COUNTS.phase37);
  expect(phase37).toHaveProperty("corpus-libreoffice-424", 2);
  expect(phase37).toHaveProperty("corpus-libreoffice-433", 1);
  expect(Object.keys(phase37 ?? {})).toHaveLength(15);

  expect(phase38).toBe(WPS_REFERENCE_PAGE_COUNTS.phase38);
  expect(phase38).toHaveProperty("corpus-libreoffice-434", 1);
  expect(phase38).toHaveProperty("corpus-libreoffice-448", 1);
  expect(Object.keys(phase38 ?? {})).toHaveLength(15);

  expect(phase39).toBe(WPS_REFERENCE_PAGE_COUNTS.phase39);
  expect(phase39).toHaveProperty("corpus-libreoffice-456", 4);
  expect(phase39).toHaveProperty("corpus-libreoffice-463", 1);
  expect(Object.keys(phase39 ?? {})).toHaveLength(15);

  expect(phase40).toBe(WPS_REFERENCE_PAGE_COUNTS.phase40);
  expect(phase40).toHaveProperty("corpus-libreoffice-464", 1);
  expect(phase40).toHaveProperty("corpus-libreoffice-478", 1);
  expect(Object.keys(phase40 ?? {})).toHaveLength(15);

  expect(phase41).toBe(WPS_REFERENCE_PAGE_COUNTS.phase41);
  expect(phase41).toHaveProperty("corpus-libreoffice-483", 8);
  expect(phase41).toHaveProperty("corpus-libreoffice-488", 14);
  expect(Object.keys(phase41 ?? {})).toHaveLength(15);

  expect(phase42).toBe(WPS_REFERENCE_PAGE_COUNTS.phase42);
  expect(phase42).toHaveProperty("corpus-libreoffice-496", 2);
  expect(phase42).toHaveProperty("corpus-libreoffice-506", 6);
  expect(Object.keys(phase42 ?? {})).toHaveLength(15);

  expect(phase43).toBe(WPS_REFERENCE_PAGE_COUNTS.phase43);
  expect(phase43).toHaveProperty("corpus-libreoffice-509", 3);
  expect(phase43).toHaveProperty("corpus-libreoffice-510", 4);
  expect(phase43).toHaveProperty("corpus-libreoffice-516", 3);
  expect(Object.keys(phase43 ?? {})).toHaveLength(15);

  expect(phase44).toBe(WPS_REFERENCE_PAGE_COUNTS.phase44);
  expect(phase44).toHaveProperty("corpus-libreoffice-525", 2);
  expect(phase44).toHaveProperty("corpus-libreoffice-530", 2);
  expect(phase44).toHaveProperty("corpus-libreoffice-536", 2);
  expect(Object.keys(phase44 ?? {})).toHaveLength(15);

  expect(phase45).toBe(WPS_REFERENCE_PAGE_COUNTS.phase45);
  expect(phase45).toHaveProperty("corpus-libreoffice-550", 33);
  expect(phase45).toHaveProperty("corpus-libreoffice-545", 3);
  expect(Object.keys(phase45 ?? {})).toHaveLength(15);

  expect(phase46).toBe(WPS_REFERENCE_PAGE_COUNTS.phase46);
  expect(phase46).toHaveProperty("corpus-libreoffice-559", 3);
  expect(phase46).toHaveProperty("corpus-libreoffice-561", 2);
  expect(Object.keys(phase46 ?? {})).toHaveLength(15);

  expect(phase47).toBe(WPS_REFERENCE_PAGE_COUNTS.phase47);
  expect(phase47).toHaveProperty("corpus-libreoffice-574", 4);
  expect(phase47).toHaveProperty("corpus-libreoffice-582", 2);
  expect(Object.keys(phase47 ?? {})).toHaveLength(15);

  expect(phase48).toBe(WPS_REFERENCE_PAGE_COUNTS.phase48);
  expect(phase48).toHaveProperty("corpus-libreoffice-584", 1);
  expect(Object.keys(phase48 ?? {})).toHaveLength(15);

  expect(phase49).toBe(WPS_REFERENCE_PAGE_COUNTS.phase49);
  expect(phase49).toHaveProperty("corpus-libreoffice-604", 2);
  expect(phase49).toHaveProperty("corpus-libreoffice-611", 1);
  expect(Object.keys(phase49 ?? {})).toHaveLength(15);

  expect(phase50).toBe(WPS_REFERENCE_PAGE_COUNTS.phase50);
  expect(phase50).toHaveProperty("corpus-libreoffice-617", 2);
  expect(phase50).toHaveProperty("corpus-libreoffice-628", 1);
  expect(Object.keys(phase50 ?? {})).toHaveLength(15);
});
