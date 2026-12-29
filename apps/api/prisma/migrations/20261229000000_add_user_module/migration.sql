-- What a person has on the home page: the documents, website boards, and later kinds.
CREATE TABLE "UserModule" (
    "userId" UUID NOT NULL,
    "id" VARCHAR(40) NOT NULL,
    "kind" VARCHAR(32) NOT NULL,
    "name" VARCHAR(80) NOT NULL DEFAULT '',
    "config" JSONB NOT NULL DEFAULT '{}',
    "color" SMALLINT NOT NULL DEFAULT 0,
    "position" INTEGER NOT NULL DEFAULT 0,
    "opensFirst" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "UserModule_pkey" PRIMARY KEY ("userId", "id"),
    CONSTRAINT "UserModule_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
