import { motion } from 'framer-motion';
import { CheckCircle, Zap, Shield, Users, BarChart3, Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

/**
 * Features overview slide for the demo
 *
 * This slide showcases key platform capabilities with icons and descriptions.
 * All content is generic and can be easily customized for specific features.
 */
const DemoFeaturesSlide = () => {
  const features = [
    {
      icon: Zap,
      title: "Lightning Fast",
      description: "Optimized performance that scales with your needs"
    },
    {
      icon: Shield,
      title: "Enterprise Security",
      description: "Bank-level encryption and compliance standards"
    },
    {
      icon: Users,
      title: "Team Collaboration",
      description: "Work seamlessly with your entire organization"
    },
    {
      icon: BarChart3,
      title: "Advanced Analytics",
      description: "Deep insights into your data and performance"
    },
    {
      icon: Settings,
      title: "Flexible Configuration",
      description: "Customize workflows to match your processes"
    },
    {
      icon: CheckCircle,
      title: "Reliable & Stable",
      description: "Built for mission-critical applications"
    }
  ];

  return (
    <div className="h-screen w-full flex items-center justify-center bg-background">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center space-y-4 mb-12"
        >
          <h2 className="text-3xl md:text-5xl font-bold">
            Powerful Features for
            <br />
            <span className="text-primary">Modern Teams</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Everything you need to streamline your workflow and boost productivity
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 * index }}
            >
              <Card className="h-full hover:shadow-lg transition-shadow duration-300">
                <CardHeader className="text-center">
                  <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-full w-fit">
                    <feature.icon className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="text-center mt-12"
        >
          <p className="text-lg text-muted-foreground">
            And many more features designed to make your work easier
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default DemoFeaturesSlide;
