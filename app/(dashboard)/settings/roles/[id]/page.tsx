import { RoleFormContainer } from "@/components/roles";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditRolePage({ params }: Props) {
  const { id } = await params;
  return <RoleFormContainer roleId={id} />;
}
