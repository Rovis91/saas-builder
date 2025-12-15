import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import PublicNavbar from '@/components/shared/public-navbar';

const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <div className="container mx-auto px-4 py-8 pt-24 max-w-4xl">
        <div className="space-y-6">
          <div className="text-center space-y-4">
            <h1 className="text-3xl font-bold">Terms of Service</h1>
            <p className="text-muted-foreground">
              This is a placeholder terms of service page.
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Placeholder Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                This terms of service page is a placeholder for template purposes.
                Replace this content with your actual terms of service when implementing the SaaS product.
              </p>
              <p>
                Consider including sections for:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Service description and scope</li>
                <li>User obligations and acceptable use</li>
                <li>Payment terms and billing</li>
                <li>Liability limitations and warranties</li>
                <li>Termination conditions</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;