-- CreateTable institution_admins
CREATE TABLE "institution_admins" (
    "id" TEXT NOT NULL,
    "institution_id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "first_name" TEXT,
    "last_name" TEXT,
    "role" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "tenant_db_name" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "institution_admins_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "institution_admins_institution_id_idx" ON "institution_admins"("institution_id");

-- CreateIndex
CREATE INDEX "institution_admins_email_idx" ON "institution_admins"("email");

-- CreateIndex
CREATE INDEX "institution_admins_role_idx" ON "institution_admins"("role");

-- CreateIndex
CREATE UNIQUE INDEX "institution_admins_institution_id_email_key" ON "institution_admins"("institution_id", "email");

-- AddForeignKey
ALTER TABLE "institution_admins" ADD CONSTRAINT "institution_admins_institution_id_fkey" FOREIGN KEY ("institution_id") REFERENCES "institutions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
