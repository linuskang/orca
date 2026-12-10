-- AddCheckConstraint
ALTER TABLE "TeamRole"
ADD CONSTRAINT "TeamRole_position_range_check"
CHECK ("position" >= 0 AND "position" <= 255);
