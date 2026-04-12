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

test("getCorpusPageCountReference resolves the checked-in WPS page counts for phases 2 through 114", () => {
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
  const phase51 = getCorpusPageCountReference("corpus/phase51");
  const phase52 = getCorpusPageCountReference("corpus/phase52");
  const phase53 = getCorpusPageCountReference("corpus/phase53");
  const phase54 = getCorpusPageCountReference("corpus/phase54");
  const phase55 = getCorpusPageCountReference("corpus/phase55");
  const phase56 = getCorpusPageCountReference("corpus/phase56");
  const phase57 = getCorpusPageCountReference("corpus/phase57");
  const phase58 = getCorpusPageCountReference("corpus/phase58");
  const phase59 = getCorpusPageCountReference("corpus/phase59");
  const phase60 = getCorpusPageCountReference("corpus/phase60");
  const phase61 = getCorpusPageCountReference("corpus/phase61");
  const phase62 = getCorpusPageCountReference("corpus/phase62");
  const phase63 = getCorpusPageCountReference("corpus/phase63");
  const phase64 = getCorpusPageCountReference("corpus/phase64");
  const phase65 = getCorpusPageCountReference("corpus/phase65");
  const phase66 = getCorpusPageCountReference("corpus/phase66");
  const phase67 = getCorpusPageCountReference("corpus/phase67");
  const phase68 = getCorpusPageCountReference("corpus/phase68");
  const phase69 = getCorpusPageCountReference("corpus/phase69");
  const phase70 = getCorpusPageCountReference("corpus/phase70");
  const phase71 = getCorpusPageCountReference("corpus/phase71");
  const phase72 = getCorpusPageCountReference("corpus/phase72");
  const phase73 = getCorpusPageCountReference("corpus/phase73");
  const phase74 = getCorpusPageCountReference("corpus/phase74");
  const phase75 = getCorpusPageCountReference("corpus/phase75");
  const phase76 = getCorpusPageCountReference("corpus/phase76");
  const phase77 = getCorpusPageCountReference("corpus/phase77");
  const phase78 = getCorpusPageCountReference("corpus/phase78");
  const phase79 = getCorpusPageCountReference("corpus/phase79");
  const phase80 = getCorpusPageCountReference("corpus/phase80");
  const phase81 = getCorpusPageCountReference("corpus/phase81");
  const phase82 = getCorpusPageCountReference("corpus/phase82");
  const phase83 = getCorpusPageCountReference("corpus/phase83");
  const phase84 = getCorpusPageCountReference("corpus/phase84");
  const phase85 = getCorpusPageCountReference("corpus/phase85");
  const phase86 = getCorpusPageCountReference("corpus/phase86");
  const phase87 = getCorpusPageCountReference("corpus/phase87");
  const phase88 = getCorpusPageCountReference("corpus/phase88");
  const phase89 = getCorpusPageCountReference("corpus/phase89");
  const phase90 = getCorpusPageCountReference("corpus/phase90");
  const phase91 = getCorpusPageCountReference("corpus/phase91");
  const phase92 = getCorpusPageCountReference("corpus/phase92");
  const phase93 = getCorpusPageCountReference("corpus/phase93");
  const phase94 = getCorpusPageCountReference("corpus/phase94");
  const phase95 = getCorpusPageCountReference("corpus/phase95");
  const phase96 = getCorpusPageCountReference("corpus/phase96");
  const phase97 = getCorpusPageCountReference("corpus/phase97");
  const phase98 = getCorpusPageCountReference("corpus/phase98");
  const phase99 = getCorpusPageCountReference("corpus/phase99");
  const phase100 = getCorpusPageCountReference("corpus/phase100");
  const phase101 = getCorpusPageCountReference("corpus/phase101");
  const phase102 = getCorpusPageCountReference("corpus/phase102");
  const phase103 = getCorpusPageCountReference("corpus/phase103");
  const phase104 = getCorpusPageCountReference("corpus/phase104");
  const phase105 = getCorpusPageCountReference("corpus/phase105");
  const phase106 = getCorpusPageCountReference("corpus/phase106");
  const phase107 = getCorpusPageCountReference("corpus/phase107");
  const phase108 = getCorpusPageCountReference("corpus/phase108");
  const phase109 = getCorpusPageCountReference("corpus/phase109");
  const phase110 = getCorpusPageCountReference("corpus/phase110");
  const phase111 = getCorpusPageCountReference("corpus/phase111");
  const phase112 = getCorpusPageCountReference("corpus/phase112");
  const phase113 = getCorpusPageCountReference("corpus/phase113");
  const phase114 = getCorpusPageCountReference("corpus/phase114");

  expect(phase2).toBe(WPS_REFERENCE_PAGE_COUNTS.phase2);
  expect(phase2).toHaveProperty("corpus-gov-008", 52);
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
  expect(phase6).toHaveProperty("corpus-openxmlsdk-036", 26);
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
  expect(phase12).toHaveProperty("corpus-poi-081", 185);
  expect(Object.keys(phase12 ?? {})).toHaveLength(8);

  expect(phase13).toBe(WPS_REFERENCE_PAGE_COUNTS.phase13);
  expect(phase13).toHaveProperty("corpus-poi-087", 1);
  expect(phase13).toHaveProperty("corpus-poi-090", 14);
  expect(phase13).toHaveProperty("corpus-python-docx-094", 1);
  expect(Object.keys(phase13 ?? {})).toHaveLength(8);

  expect(phase14).toBe(WPS_REFERENCE_PAGE_COUNTS.phase14);
  expect(phase14).toHaveProperty("corpus-openxmlsdk-095", 26);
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
  expect(phase25).toHaveProperty("corpus-libreoffice-250", 2);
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

  expect(phase51).toBe(WPS_REFERENCE_PAGE_COUNTS.phase51);
  expect(phase51).toHaveProperty("corpus-libreoffice-634", 2);
  expect(Object.keys(phase51 ?? {})).toHaveLength(15);

  expect(phase52).toBe(WPS_REFERENCE_PAGE_COUNTS.phase52);
  expect(phase52).toHaveProperty("corpus-libreoffice-647", 6);
  expect(phase52).toHaveProperty("corpus-libreoffice-649", 3);
  expect(Object.keys(phase52 ?? {})).toHaveLength(15);

  expect(phase53).toBe(WPS_REFERENCE_PAGE_COUNTS.phase53);
  expect(Object.keys(phase53 ?? {})).toHaveLength(15);

  expect(phase54).toBe(WPS_REFERENCE_PAGE_COUNTS.phase54);
  expect(phase54).toHaveProperty("corpus-libreoffice-680", 4);
  expect(Object.keys(phase54 ?? {})).toHaveLength(15);

  expect(phase55).toBe(WPS_REFERENCE_PAGE_COUNTS.phase55);
  expect(phase55).toHaveProperty("corpus-libreoffice-692", 2);
  expect(phase55).toHaveProperty("corpus-libreoffice-700", 2);
  expect(Object.keys(phase55 ?? {})).toHaveLength(15);

  expect(phase56).toBe(WPS_REFERENCE_PAGE_COUNTS.phase56);
  expect(phase56).toHaveProperty("corpus-libreoffice-708", 3);
  expect(Object.keys(phase56 ?? {})).toHaveLength(15);

  expect(phase57).toBe(WPS_REFERENCE_PAGE_COUNTS.phase57);
  expect(phase57).toHaveProperty("corpus-libreoffice-719", 4);
  expect(Object.keys(phase57 ?? {})).toHaveLength(15);

  expect(phase58).toBe(WPS_REFERENCE_PAGE_COUNTS.phase58);
  expect(Object.keys(phase58 ?? {})).toHaveLength(15);

  expect(phase59).toBe(WPS_REFERENCE_PAGE_COUNTS.phase59);
  expect(phase59).toHaveProperty("corpus-libreoffice-756", 2);
  expect(Object.keys(phase59 ?? {})).toHaveLength(15);

  expect(phase60).toBe(WPS_REFERENCE_PAGE_COUNTS.phase60);
  expect(phase60).toHaveProperty("corpus-libreoffice-767", 2);
  expect(Object.keys(phase60 ?? {})).toHaveLength(15);

  expect(phase61).toBe(WPS_REFERENCE_PAGE_COUNTS.phase61);
  expect(phase61).toHaveProperty("corpus-libreoffice-782", 2);
  expect(phase61).toHaveProperty("corpus-libreoffice-786", 2);
  expect(Object.keys(phase61 ?? {})).toHaveLength(15);

  expect(phase62).toBe(WPS_REFERENCE_PAGE_COUNTS.phase62);
  expect(phase62).toHaveProperty("corpus-libreoffice-796", 1);
  expect(phase62).toHaveProperty("corpus-libreoffice-797", 14);
  expect(Object.keys(phase62 ?? {})).toHaveLength(15);

  expect(phase63).toBe(WPS_REFERENCE_PAGE_COUNTS.phase63);
  expect(phase63).toHaveProperty("corpus-libreoffice-809", 2);
  expect(phase63).toHaveProperty("corpus-libreoffice-822", 3);
  expect(Object.keys(phase63 ?? {})).toHaveLength(15);

  expect(phase64).toBe(WPS_REFERENCE_PAGE_COUNTS.phase64);
  expect(phase64).toHaveProperty("corpus-libreoffice-833", 12);
  expect(Object.keys(phase64 ?? {})).toHaveLength(15);

  expect(phase65).toBe(WPS_REFERENCE_PAGE_COUNTS.phase65);
  expect(phase65).toHaveProperty("corpus-libreoffice-845", 4);
  expect(Object.keys(phase65 ?? {})).toHaveLength(15);

  expect(phase66).toBe(WPS_REFERENCE_PAGE_COUNTS.phase66);
  expect(phase66).toHaveProperty("corpus-libreoffice-856", 3);
  expect(phase66).toHaveProperty("corpus-libreoffice-854", 2);
  expect(Object.keys(phase66 ?? {})).toHaveLength(15);

  expect(phase67).toBe(WPS_REFERENCE_PAGE_COUNTS.phase67);
  expect(phase67).toHaveProperty("corpus-libreoffice-870", 2);
  expect(Object.keys(phase67 ?? {})).toHaveLength(15);

  expect(phase68).toBe(WPS_REFERENCE_PAGE_COUNTS.phase68);
  expect(phase68).toHaveProperty("corpus-libreoffice-885", 2);
  expect(Object.keys(phase68 ?? {})).toHaveLength(15);

  expect(phase69).toBe(WPS_REFERENCE_PAGE_COUNTS.phase69);
  expect(phase69).toHaveProperty("corpus-libreoffice-909", 2);
  expect(phase69).toHaveProperty("corpus-libreoffice-912", 2);
  expect(Object.keys(phase69 ?? {})).toHaveLength(15);

  expect(phase70).toBe(WPS_REFERENCE_PAGE_COUNTS.phase70);
  expect(phase70).toHaveProperty("corpus-libreoffice-923", 1);
  expect(phase70).toHaveProperty("corpus-libreoffice-919", 2);
  expect(Object.keys(phase70 ?? {})).toHaveLength(15);

  expect(phase71).toBe(WPS_REFERENCE_PAGE_COUNTS.phase71);
  expect(phase71).toHaveProperty("corpus-libreoffice-929", 2);
  expect(phase71).toHaveProperty("corpus-libreoffice-931", 4);
  expect(phase71).toHaveProperty("corpus-libreoffice-935", 4);
  expect(Object.keys(phase71 ?? {})).toHaveLength(15);

  expect(phase72).toBe(WPS_REFERENCE_PAGE_COUNTS.phase72);
  expect(phase72).toHaveProperty("corpus-libreoffice-947", 4);
  expect(phase72).toHaveProperty("corpus-libreoffice-954", 2);
  expect(Object.keys(phase72 ?? {})).toHaveLength(15);

  expect(phase73).toBe(WPS_REFERENCE_PAGE_COUNTS.phase73);
  expect(phase73).toHaveProperty("corpus-libreoffice-967", 3);
  expect(phase73).toHaveProperty("corpus-libreoffice-969", 3);
  expect(Object.keys(phase73 ?? {})).toHaveLength(15);

  expect(phase74).toBe(WPS_REFERENCE_PAGE_COUNTS.phase74);
  expect(phase74).toHaveProperty("corpus-libreoffice-975", 8);
  expect(Object.keys(phase74 ?? {})).toHaveLength(15);

  expect(phase75).toBe(WPS_REFERENCE_PAGE_COUNTS.phase75);
  expect(phase75).toHaveProperty("corpus-libreoffice-1000", 3);
  expect(phase75).toHaveProperty("corpus-libreoffice-996", 2);
  expect(Object.keys(phase75 ?? {})).toHaveLength(15);

  expect(phase76).toBe(WPS_REFERENCE_PAGE_COUNTS.phase76);
  expect(phase76).toHaveProperty("corpus-libreoffice-1011", 5);
  expect(phase76).toHaveProperty("corpus-libreoffice-1017", 3);
  expect(Object.keys(phase76 ?? {})).toHaveLength(15);

  expect(phase77).toBe(WPS_REFERENCE_PAGE_COUNTS.phase77);
  expect(phase77).toHaveProperty("corpus-libreoffice-1020", 3);
  expect(phase77).toHaveProperty("corpus-libreoffice-1025", 3);
  expect(Object.keys(phase77 ?? {})).toHaveLength(15);

  expect(phase78).toBe(WPS_REFERENCE_PAGE_COUNTS.phase78);
  expect(phase78).toHaveProperty("corpus-libreoffice-1034", 3);
  expect(phase78).toHaveProperty("corpus-libreoffice-1039", 2);
  expect(Object.keys(phase78 ?? {})).toHaveLength(15);

  expect(phase79).toBe(WPS_REFERENCE_PAGE_COUNTS.phase79);
  expect(phase79).toHaveProperty("corpus-libreoffice-1053", 3);
  expect(phase79).toHaveProperty("corpus-libreoffice-1056", 3);
  expect(Object.keys(phase79 ?? {})).toHaveLength(15);

  expect(phase80).toBe(WPS_REFERENCE_PAGE_COUNTS.phase80);
  expect(Object.keys(phase80 ?? {})).toHaveLength(15);

  expect(phase81).toBe(WPS_REFERENCE_PAGE_COUNTS.phase81);
  expect(Object.keys(phase81 ?? {})).toHaveLength(15);

  expect(phase82).toBe(WPS_REFERENCE_PAGE_COUNTS.phase82);
  expect(Object.keys(phase82 ?? {})).toHaveLength(15);

  expect(phase83).toBe(WPS_REFERENCE_PAGE_COUNTS.phase83);
  expect(phase83).toHaveProperty("corpus-libreoffice-1114", 3);
  expect(phase83).toHaveProperty("corpus-libreoffice-1117", 3);
  expect(Object.keys(phase83 ?? {})).toHaveLength(15);

  expect(phase84).toBe(WPS_REFERENCE_PAGE_COUNTS.phase84);
  expect(phase84).toHaveProperty("corpus-libreoffice-1127", 4);
  expect(Object.keys(phase84 ?? {})).toHaveLength(15);

  expect(phase85).toBe(WPS_REFERENCE_PAGE_COUNTS.phase85);
  expect(phase85).toHaveProperty("corpus-libreoffice-1149", 2);
  expect(Object.keys(phase85 ?? {})).toHaveLength(15);

  expect(phase86).toBe(WPS_REFERENCE_PAGE_COUNTS.phase86);
  expect(phase86).toHaveProperty("corpus-libreoffice-1167", 3);
  expect(Object.keys(phase86 ?? {})).toHaveLength(15);

  expect(phase87).toBe(WPS_REFERENCE_PAGE_COUNTS.phase87);
  expect(phase87).toHaveProperty("corpus-libreoffice-1172", 2);
  expect(Object.keys(phase87 ?? {})).toHaveLength(15);

  expect(phase88).toBe(WPS_REFERENCE_PAGE_COUNTS.phase88);
  expect(phase88).toHaveProperty("corpus-libreoffice-1193", 2);
  expect(Object.keys(phase88 ?? {})).toHaveLength(15);

  expect(phase89).toBe(WPS_REFERENCE_PAGE_COUNTS.phase89);
  expect(phase89).toHaveProperty("corpus-libreoffice-1201", 2);
  expect(Object.keys(phase89 ?? {})).toHaveLength(15);

  expect(phase90).toBe(WPS_REFERENCE_PAGE_COUNTS.phase90);
  expect(phase90).toHaveProperty("corpus-libreoffice-1227", 3);
  expect(Object.keys(phase90 ?? {})).toHaveLength(15);

  expect(phase91).toBe(WPS_REFERENCE_PAGE_COUNTS.phase91);
  expect(phase91).toHaveProperty("corpus-libreoffice-1237", 1);
  expect(phase91).toHaveProperty("corpus-libreoffice-1243", 6);
  expect(Object.keys(phase91 ?? {})).toHaveLength(15);

  // Phases 92-111
  for (const [phase, ref] of [
    [phase92, "phase92"], [phase93, "phase93"], [phase94, "phase94"],
    [phase95, "phase95"], [phase96, "phase96"], [phase97, "phase97"],
    [phase98, "phase98"], [phase99, "phase99"], [phase100, "phase100"],
    [phase101, "phase101"], [phase102, "phase102"], [phase103, "phase103"],
    [phase104, "phase104"], [phase105, "phase105"], [phase106, "phase106"],
    [phase107, "phase107"], [phase108, "phase108"], [phase109, "phase109"],
    [phase110, "phase110"], [phase111, "phase111"],
    [phase112, "phase112"], [phase113, "phase113"],
  ] as const) {
    expect(phase).toBe(WPS_REFERENCE_PAGE_COUNTS[ref]);
    expect(Object.keys(phase ?? {})).toHaveLength(15);
  }

  // Phase 114 has only 1 sample (exhausted source pool)
  expect(phase114).toBe(WPS_REFERENCE_PAGE_COUNTS.phase114);
  expect(Object.keys(phase114 ?? {})).toHaveLength(1);

  // Spot checks for multi-page samples
  expect(phase92).toHaveProperty("corpus-libreoffice-1249", 6);
  expect(phase93).toHaveProperty("corpus-libreoffice-1265", 5);
  expect(phase97).toHaveProperty("corpus-libreoffice-1325", 4);
  expect(phase91).toHaveProperty("corpus-libreoffice-1239", 2);
  expect(phase100).toHaveProperty("corpus-libreoffice-1365", 35);
  expect(phase100).toHaveProperty("corpus-libreoffice-1377", 14);
  expect(phase104).toHaveProperty("corpus-libreoffice-1425", 1);
  expect(phase107).toHaveProperty("corpus-libreoffice-1469", 7);
  expect(phase110).toHaveProperty("corpus-libreoffice-1516", 15);
  expect(phase113).toHaveProperty("corpus-libreoffice-1565", 18);
});
