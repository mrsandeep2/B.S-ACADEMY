import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import { MapPin, Phone, Mail, Clock, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const contactInfo = [
  { icon: MapPin, label: "Visit Us", value: "Jamunia Jagdishpur, W. Champaran, Bihar", gradient: "from-primary to-primary/70" },
  { icon: Phone, label: "Call Us", value: "+91 99340 62054", gradient: "from-secondary to-secondary/70" },
  { icon: Mail, label: "Email Us", value: "info@balsanskaracademy.in", gradient: "from-accent to-accent/70" },
  { icon: Clock, label: "Working Hours", value: "Mon – Sat: 8:00 AM – 3:00 PM", gradient: "from-primary to-secondary" },
];

const ContactSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const { toast } = useToast();
  const [form, setForm] = useState({ studentName: "", parentName: "", phone: "", admissionNo: "", message: "" });
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const { error } = await supabase.from("contact_messages").insert({
      student_name: form.studentName,
      parent_name: form.parentName,
      phone: form.phone,
      admission_no: form.admissionNo || null,
      message: form.message,
    });
    setSubmitting(false);
    if (error) {
      toast({ title: "Error", description: "Failed to send message. Please try again.", variant: "destructive" });
    } else {
      toast({ title: "Message Sent!", description: "We'll get back to you soon." });
      setForm({ studentName: "", parentName: "", phone: "", admissionNo: "", message: "" });
    }
  };

  return (
    <section id="contact" className="py-10 md:py-14 px-4 md:px-8 lg:px-16 relative overflow-hidden" ref={ref}>
      {/* Rich background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.03] via-muted/50 to-secondary/[0.05]" />
      <div className="absolute top-20 right-10 w-72 h-72 bg-accent/[0.06] rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-10 w-96 h-96 bg-primary/[0.04] rounded-full blur-3xl" />

      <div className="container mx-auto relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-8 md:mb-16"
        >
          <span className="font-mono-display text-secondary font-semibold text-xs uppercase tracking-[0.25em]">Get In Touch</span>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mt-3">
            Contact Us
          </h2>
          <p className="text-muted-foreground mt-4 max-w-lg mx-auto font-body">
            Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Contact info — 2 cols */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-2 space-y-4"
          >
            {contactInfo.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, x: -20 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 0.3 + i * 0.1 }}
                whileHover={{ x: 5, scale: 1.02 }}
                className="group flex items-start gap-4 p-4 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/60 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/[0.06] transition-all duration-300"
              >
                <div className={`flex-shrink-0 p-3 rounded-xl bg-gradient-to-br ${item.gradient} text-primary-foreground shadow-md`}>
                  <item.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-foreground text-sm font-body group-hover:text-primary transition-colors">{item.label}</p>
                  <p className="text-muted-foreground text-sm font-body mt-0.5">{item.value}</p>
                </div>
              </motion.div>
            ))}

            {/* Google Map */}
            <div className="aspect-[4/3] rounded-2xl border border-border/60 mt-4 overflow-hidden relative shadow-lg">
              <iframe
                src="https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=B.S+Academy+Jamunia+Jagdishpur+West+Champaran+Bihar&zoom=16"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="B.S Academy Location - Jamunia Jagdishpur, West Champaran, Bihar"
                className="absolute inset-0 w-full h-full"
              />
            </div>
          </motion.div>

          {/* Form — 3 cols */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="lg:col-span-3"
          >
            <form onSubmit={handleSubmit} className="relative rounded-3xl overflow-hidden">
              {/* Gradient border effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-secondary/10 to-accent/20 rounded-3xl" />
              <div className="relative m-[1px] bg-card/95 backdrop-blur-sm rounded-[23px] p-8 md:p-10 space-y-5">
                {/* Top accent bar */}
                <div className="absolute top-0 left-8 right-8 h-1 bg-gradient-to-r from-primary via-secondary to-accent rounded-b-full" />
                
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-secondary text-primary-foreground">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-bold text-foreground">Send us a Message</h3>
                    <p className="text-sm text-muted-foreground font-body">Fill in the form below and we'll get back to you.</p>
                  </div>
                </div>
                
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    placeholder="Student Name"
                    value={form.studentName}
                    onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                    onFocus={() => setFocusedField("studentName")}
                    onBlur={() => setFocusedField(null)}
                    required
                    className={`h-12 rounded-xl bg-muted/40 border-border/50 transition-all duration-300 ${focusedField === "studentName" ? "border-primary/50 shadow-md shadow-primary/[0.08] bg-background" : "hover:border-border hover:bg-muted/60"}`}
                  />
                  <Input
                    placeholder="Parent's Name"
                    value={form.parentName}
                    onChange={(e) => setForm({ ...form, parentName: e.target.value })}
                    onFocus={() => setFocusedField("parentName")}
                    onBlur={() => setFocusedField(null)}
                    required
                    className={`h-12 rounded-xl bg-muted/40 border-border/50 transition-all duration-300 ${focusedField === "parentName" ? "border-primary/50 shadow-md shadow-primary/[0.08] bg-background" : "hover:border-border hover:bg-muted/60"}`}
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    placeholder="Mobile Number"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    onFocus={() => setFocusedField("phone")}
                    onBlur={() => setFocusedField(null)}
                    required
                    className={`h-12 rounded-xl bg-muted/40 border-border/50 transition-all duration-300 ${focusedField === "phone" ? "border-primary/50 shadow-md shadow-primary/[0.08] bg-background" : "hover:border-border hover:bg-muted/60"}`}
                  />
                  <Input
                    placeholder="Admission No. (Optional)"
                    value={form.admissionNo}
                    onChange={(e) => setForm({ ...form, admissionNo: e.target.value })}
                    onFocus={() => setFocusedField("admissionNo")}
                    onBlur={() => setFocusedField(null)}
                    className={`h-12 rounded-xl bg-muted/40 border-border/50 transition-all duration-300 ${focusedField === "admissionNo" ? "border-primary/50 shadow-md shadow-primary/[0.08] bg-background" : "hover:border-border hover:bg-muted/60"}`}
                  />
                </div>
                <Textarea
                  placeholder="Your Message"
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  onFocus={() => setFocusedField("message")}
                  onBlur={() => setFocusedField(null)}
                  required
                  className={`rounded-xl resize-none bg-muted/40 border-border/50 transition-all duration-300 ${focusedField === "message" ? "border-primary/50 shadow-md shadow-primary/[0.08] bg-background" : "hover:border-border hover:bg-muted/60"}`}
                />
                <Button type="submit" size="lg" disabled={submitting} className="w-full bg-gradient-to-r from-primary via-primary to-secondary text-primary-foreground hover:opacity-90 h-12 rounded-xl font-semibold shadow-lg shadow-primary/20 transition-all duration-300 hover:shadow-xl hover:shadow-primary/30">
                  {submitting ? "Sending..." : <><Send className="h-4 w-4 mr-2" /> Send Message</>}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
