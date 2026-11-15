-- The study bento's background switch shipped today with Glass as its default; the default is now
-- Light. Clear the saved choice once so everyone starts from the new default (it is only cosmetic).
UPDATE "profiles" SET "ui_prefs" = "ui_prefs" - 'dashBento' WHERE "ui_prefs" ? 'dashBento';
