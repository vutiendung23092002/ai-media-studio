import { PageHeader } from "@/components/layout/page-header";
import { ProviderConfigsManager } from "@/components/settings/provider-configs-manager";
import { SettingsForm } from "@/components/settings/settings-form";

export default function SettingsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Settings"
        title="Server Credentials"
        description="Configure provider and Google values for server-side routes. Secret fields are saved but never returned to the browser."
      />
      <SettingsForm />
      <div className="mt-5">
        <ProviderConfigsManager />
      </div>
    </div>
  );
}
