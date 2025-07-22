import { useState, useEffect } from "react";
import {
  BarChart3,
  TrendingUp,
  PieChart,
  Target,
  Users,
  Zap,
  CheckCircle,
  Menu,
  X,
  Star,
} from "lucide-react";
import DemoChart from "../../Components/Demo-chart";
import { useNavigate } from "react-router";
import NavBar from "../../Components/Navbar";

export default function LandingPage() {
  const navigate = useNavigate();
  const [visibleElements, setVisibleElements] = useState(new Set());

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleElements((prev) => new Set([...prev, entry.target.id]));
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "50px 0px -50px 0px",
      }
    );

    const elements = document.querySelectorAll("[data-animate]");
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const features = [
    {
      icon: BarChart3,
      title: "Interactive Dashboards",
      description:
        "Create stunning, interactive dashboards that bring your data to life with real-time updates and customizable visualizations.",
    },
    {
      icon: TrendingUp,
      title: "Predictive Analytics",
      description:
        "Leverage advanced algorithms to forecast trends and make data-driven predictions for better business outcomes.",
    },
    {
      icon: PieChart,
      title: "Multi-Format Support",
      description:
        "Import data from various sources including CSV, Excel, databases, and APIs with seamless integration.",
    },
    {
      icon: Target,
      title: "Smart Insights",
      description:
        "Get smart insights and recommendations that help you identify patterns and opportunities in your data.",
    },
    {
      icon: Users,
      title: "Team Collaboration",
      description:
        "Share dashboards and insights with your team, enabling collaborative decision-making across your organization.",
    },
    {
      icon: Zap,
      title: "Real-time Processing",
      description:
        "Process and visualize data in real-time, ensuring your decisions are based on the most current information.",
    },
  ];
  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Data Analyst at TechCorp",
      content:
        "This platform transformed how we approach data analysis. The visualizations are stunning and the insights are actionable.",
      rating: 5,
    },
    {
      name: "Michael Chen",
      role: "CEO at StartupXYZ",
      content:
        "We've seen a 40% improvement in decision-making speed since implementing this solution. Highly recommended!",
      rating: 5,
    },
    {
      name: "Emily Rodriguez",
      role: "Marketing Director",
      content:
        "The predictive analytics feature helped us optimize our campaigns and increase ROI by 25%.",
      rating: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <NavBar />
      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <div className="hero-text-1">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Transform Your Data Into
                <span className="text-blue-600 block">Actionable Insights</span>
              </h1>
            </div>

            <div className="hero-text-2">
              <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
                Unlock the power of your data with our advanced visualization
                platform. Make smarter decisions faster with interactive
                dashboards, predictive analytics, and intelligent insights.
              </p>
            </div>

            <div className="hero-buttons">
              <div className="flex flex-wrap justify-center gap-4">
                <button
                  className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 hover:shadow-xl transform hover:-translate-y-1 hover:scale-105 transition-all duration-300 text-lg font-medium group cursor-pointer"
                  onClick={() => {
                    navigate("/register");
                  }}
                >
                  Get Started Free
                  <span className="inline-block ml-2 transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </button>
                <button className="px-8 py-4 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 hover:shadow-lg transform hover:-translate-y-1 hover:scale-105 transition-all duration-300 text-lg font-medium cursor-pointer">
                  Watch Demo
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section
        id="features"
        className="py-20 bg-gradient-to-br from-gray-50 to-blue-50/30"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Powerful Features for Data-Driven Decisions
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need to visualize, analyze, and act on your data in
              one comprehensive platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                id={`feature-${index}`}
                data-animate
                className={`bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-500 hover:-translate-y-2 hover:scale-105 border border-gray-100 group cursor-pointer ${
                  visibleElements.has(`feature-${index}`)
                    ? "animate-fade-in-up opacity-100"
                    : "opacity-0 translate-y-8"
                }`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="p-8">
                  <div className="flex items-center mb-6">
                    <div className="bg-gradient-to-br from-blue-100 to-blue-200 p-4 rounded-xl group-hover:scale-110 transition-transform duration-300">
                      <feature.icon className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors duration-300">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
                Why Choose Insight X?
              </h2>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                We believe that great decisions come from great data
                visualization. Our platform combines cutting-edge technology
                with intuitive design to help you unlock insights that drive
                business growth.
              </p>

              <div className="space-y-4">
                {[
                  "99.9% uptime guarantee",
                  "Enterprise-grade security",
                  "24/7 customer support",
                  "Easy integration with existing tools",
                  "Scalable for teams of any size",
                ].map((benefit, index) => (
                  <div
                    key={index}
                    className="flex items-center group cursor-pointer"
                  >
                    <CheckCircle className="h-5 w-5 text-green-500 mr-4 group-hover:scale-110 transition-transform duration-300" />
                    <span className="text-gray-700 group-hover:text-gray-900 transition-colors duration-300">
                      {benefit}
                    </span>
                  </div>
                ))}
              </div>

              <button className="mt-8 px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 hover:shadow-lg transform hover:-translate-y-1 hover:scale-105 transition-all duration-300 cursor-pointer">
                Learn More About Us
              </button>
            </div>

            <DemoChart />
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section
        id="testimonials"
        className="py-20 bg-gradient-to-br from-gray-50 to-blue-50/30"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Trusted by Data Professionals Worldwide
            </h2>
            <p className="text-xl text-gray-600">
              See what our customers have to say about their experience
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="bg-white rounded-xl shadow-md p-8 hover:shadow-xl hover:-translate-y-2 hover:scale-105 transition-all duration-300 border border-gray-100 cursor-pointer"
              >
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-5 w-5 text-yellow-400 fill-current animate-pulse"
                      style={{ animationDelay: `${i * 0.1}s` }}
                    />
                  ))}
                </div>
                <p className="text-gray-600 mb-6 leading-relaxed italic">
                  "{testimonial.content}"
                </p>
                <div>
                  <p className="font-semibold text-gray-900">
                    {testimonial.name}
                  </p>
                  <p className="text-sm text-gray-500">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 overflow-hidden">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8 relative z-10">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to Transform Your Data?
          </h2>
          <p className="text-xl mb-8 leading-relaxed">
            Join thousands of professionals who trust Insight X for their data
            visualization needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-8 py-4 bg-blue-600 text-white hover:shadow-lg transform hover:-translate-y-1 hover:scale-105 transition-all duration-300 text-lg font-medium rounded-lg cursor-pointer">
              Start Your Free Trial
            </button>
            <button className="px-8 py-4 border-2 border-blue-600 text-blue-600 hover:bg-white hover:text-blue-600 hover:shadow-lg transform hover:-translate-y-1 hover:scale-105 transition-all duration-300 text-lg font-medium rounded-lg cursor-pointer">
              Schedule a Demo
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <BarChart3 className="h-8 w-8 text-blue-400" />
                <span className="ml-2 text-xl font-bold">Insight X</span>
              </div>
              <p className="text-gray-400 leading-relaxed">
                Empowering businesses with intelligent data visualization and
                analytics.
              </p>
            </div>

            {[
              {
                title: "Product",
                links: ["Features", "Pricing", "Integrations", "API"],
              },
              {
                title: "Company",
                links: ["About", "Blog", "Careers", "Contact"],
              },
              {
                title: "Support",
                links: ["Help Center", "Documentation", "Community", "Status"],
              },
            ].map((section, index) => (
              <div key={index}>
                <h3 className="text-lg font-semibold mb-4">{section.title}</h3>
                <ul className="space-y-2 text-gray-400">
                  {section.links.map((link, linkIndex) => (
                    <li key={linkIndex}>
                      <a
                        href="#"
                        className="hover:text-white transition-colors duration-200 cursor-pointer"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 Insight X. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slide-in-left {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slide-in-right {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes bounce-in {
          0% {
            opacity: 0;
            transform: scale(0.3);
          }
          50% {
            opacity: 1;
            transform: scale(1.05);
          }
          70% {
            transform: scale(0.9);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }

        .hero-text-1 {
          animation: fade-in-up 0.8s ease-out 0.2s forwards;
          opacity: 0;
        }

        .hero-text-2 {
          animation: fade-in-up 0.8s ease-out 0.4s forwards;
          opacity: 0;
        }

        .hero-buttons {
          animation: fade-in-up 0.8s ease-out 0.4s forwards;
          opacity: 0;
        }

        /* Smooth scrolling */
        html {
          scroll-behavior: smooth;
        }

        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 8px;
        }

        ::-webkit-scrollbar-track {
          background: #f1f1f1;
        }

        ::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 4px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }

        /* Enhanced hover effects */
        .group:hover .group-hover\\:rotate-12 {
          transform: rotate(12deg) scale(1.1);
        }

        .group:hover .group-hover\\:rotate-6 {
          transform: rotate(6deg) scale(1.1);
        }
      `}</style>
    </div>
  );
}
