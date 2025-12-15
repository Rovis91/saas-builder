import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import PublicNavbar from '@/components/shared/public-navbar';

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <div className="container mx-auto px-4 py-8 pt-24 max-w-4xl">
        <div className="space-y-6">
          <div className="text-center space-y-4">
            <h1 className="text-3xl font-bold">Privacy Policy</h1>
            <p className="text-muted-foreground">
              This is a placeholder privacy policy page.
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Placeholder Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                This privacy policy page is a placeholder for template purposes.
                Replace this content with your actual privacy policy when implementing the SaaS product.
              </p>
              <p>
                Consider including sections for:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Data collection practices</li>
                <li>How data is used and protected</li>
                <li>User rights and choices</li>
                <li>Contact information for privacy inquiries</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;