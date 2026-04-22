-- AlterTable
ALTER TABLE "KnowledgeBase" ADD COLUMN     "isGlobal" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE "CampaignKnowledgeBase" (
    "campaignId" TEXT NOT NULL,
    "knowledgeBaseId" TEXT NOT NULL,

    CONSTRAINT "CampaignKnowledgeBase_pkey" PRIMARY KEY ("campaignId","knowledgeBaseId")
);

-- AddForeignKey
ALTER TABLE "CampaignKnowledgeBase" ADD CONSTRAINT "CampaignKnowledgeBase_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CampaignKnowledgeBase" ADD CONSTRAINT "CampaignKnowledgeBase_knowledgeBaseId_fkey" FOREIGN KEY ("knowledgeBaseId") REFERENCES "KnowledgeBase"("id") ON DELETE CASCADE ON UPDATE CASCADE;
