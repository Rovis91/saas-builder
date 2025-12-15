import { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { telegramService } from '@/utils/telegram.utils';
import { errorService } from '@/services/error.service';

interface FeedbackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  email: string;
}

const AUTO_CLOSE_DELAY = 3000; // 3 seconds

export function FeedbackDialog({ open, onOpenChange, userId, email }: FeedbackDialogProps) {
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showThankYou, setShowThankYou] = useState(false);

  const handleClose = useCallback(() => {
    if (!isSubmitting) {
      setShowThankYou(false);
      setMessage('');
      onOpenChange(false);
    }
  }, [isSubmitting, onOpenChange]);

  // Auto-close thank you message after delay
  useEffect(() => {
    if (showThankYou) {
      const timer = setTimeout(() => {
        handleClose();
      }, AUTO_CLOSE_DELAY);

      return () => clearTimeout(timer);
    }
  }, [showThankYou, handleClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!message.trim()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await telegramService.sendFeedback(message.trim(), userId, email);
      setMessage('');
      setShowThankYou(true);
    } catch (error) {
      errorService.handle(error, 'Send Feedback');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Thank you view
  if (showThankYou) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden">
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative"
            >
              {/* Animated background gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent" />
              
              {/* Content */}
              <div className="relative p-8 text-center">
                {/* Animated check icon */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 200,
                    damping: 15,
                    delay: 0.1,
                  }}
                  className="relative inline-flex items-center justify-center mb-6"
                >
                  <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 200,
                      damping: 15,
                      delay: 0.2,
                    }}
                    className="relative w-20 h-20 bg-primary rounded-full flex items-center justify-center shadow-lg"
                  >
                    <CheckCircle2 className="w-10 h-10 text-primary-foreground" strokeWidth={2.5} />
                  </motion.div>
                  
                  {/* Sparkle effects */}
                  {[...Array(6)].map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: [0, 1, 0], scale: [0, 1, 0] }}
                      transition={{
                        duration: 1.5,
                        delay: 0.3 + i * 0.1,
                        repeat: Infinity,
                        repeatDelay: 2,
                      }}
                      className="absolute"
                      style={{
                        top: `${50 + Math.sin(i * Math.PI / 3) * 40}%`,
                        left: `${50 + Math.cos(i * Math.PI / 3) * 40}%`,
                      }}
                    >
                      <Sparkles className="w-4 h-4 text-primary" />
                    </motion.div>
                  ))}
                </motion.div>

                {/* Title with stagger animation */}
                <motion.h3
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-2xl font-bold mb-2 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent"
                >
                  Merci pour votre message !
                </motion.h3>

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="text-muted-foreground mb-6 leading-relaxed"
                >
                  Nous avons bien reçu votre demande et vous répondrons dans les plus brefs délais.
                </motion.p>

                {/* Button with hover animation */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleClose}
                    className="w-full px-6 py-3 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors shadow-md hover:shadow-lg"
                  >
                    Parfait, merci !
                  </motion.button>
                </motion.div>
              </div>
            </motion.div>
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    );
  }

  // Form view
  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Aide & Feedback</DialogTitle>
          <DialogDescription>
            Partagez vos questions, suggestions ou signalements. Nous vous répondrons rapidement.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div >
            <Label htmlFor="feedback-message">
              Votre message <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="feedback-message"
              placeholder="Décrivez votre demande, suggestion ou problème..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              disabled={isSubmitting}
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="submit" disabled={isSubmitting || !message.trim()}>
              {isSubmitting ? 'Envoi...' : 'Envoyer'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
