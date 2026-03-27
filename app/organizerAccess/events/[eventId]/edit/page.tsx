import { OrganizerEventEditorPage } from "@/components/organizer/organizer-event-editor-page";

type PageProps = {
  params: Promise<{
    eventId: string;
  }>;
};

export default async function OrganizerEditEventRoute({ params }: PageProps) {
  const { eventId } = await params;

  return <OrganizerEventEditorPage mode="edit" eventId={eventId} />;
}