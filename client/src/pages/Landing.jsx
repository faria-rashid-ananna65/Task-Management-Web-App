import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HiOutlineCheckCircle,
  HiOutlineFolder,
  HiOutlineChat,
  HiOutlineBell,
  HiOutlineCalendar,
  HiOutlineSearch,
  HiOutlineShieldCheck,
  HiOutlineGlobeAlt,

  HiOutlineArrowRight,
  HiOutlineMenu,
  HiOutlineX,
} from 'react-icons/hi';

const features = [
  { icon: HiOutlineCheckCircle, title: 'Task Management', description: 'Create, assign, and track tasks with priorities and deadlines.' },
  { icon: HiOutlineFolder, title: 'Project Organization', description: 'Organize tasks into projects with custom colors and descriptions.' },
  { icon: HiOutlineChat, title: 'Real-time Chat', description: 'Communicate with your team in real-time with instant messaging.' },
  { icon: HiOutlineBell, title: 'Smart Notifications', description: 'Stay updated with task assignments, comments, and mentions.' },
  { icon: HiOutlineCalendar, title: 'Calendar View', description: 'Visualize your tasks and deadlines on an interactive calendar.' },
  { icon: HiOutlineSearch, title: 'Powerful Search', description: 'Find anything quickly with full-text search across all content.' },
  { icon: HiOutlineShieldCheck, title: 'Role-based Access', description: 'Control who can do what with owner, admin, and member roles.' },
  { icon: HiOutlineGlobeAlt, title: 'Real-time Updates', description: 'See changes instantly with Socket.io powered live updates.' },
];

const steps = [
  { step: '01', title: 'Create Account', description: 'Sign up for free in seconds.' },
  { step: '02', title: 'Create Projects', description: 'Set up your projects and invite team members.' },
  { step: '03', title: 'Manage Tasks', description: 'Create, assign, and track tasks to completion.' },
];

const testimonials = [
  { name: 'Sarah Johnson', role: 'Product Manager', content: 'TaskFlow has transformed how our team collaborates. We ship features 40% faster now.' },
  { name: 'Mike Chen', role: 'Engineering Lead', content: 'The best task management tool we have used. Simple, powerful, and beautiful.' },
  { name: 'Emily Davis', role: 'Startup Founder', content: 'TaskFlow keeps our entire team aligned. The real-time features are incredible.' },
];

const pricing = [
  { name: 'Free', price: '$0', period: 'forever', features: ['3 Projects', '10 Tasks per project', 'Basic features', 'Email support'], cta: 'Get Started', popular: false },
  { name: 'Pro', price: '$9', period: 'per month', features: ['Unlimited Projects', 'Unlimited Tasks', 'All features', 'Priority support', 'Advanced analytics'], cta: 'Start Free Trial', popular: true },
  { name: 'Enterprise', price: '$29', period: 'per month', features: ['Everything in Pro', 'Custom branding', 'API access', 'Dedicated support', 'SSO'], cta: 'Contact Sales', popular: false },
];

const faqs = [
  { q: 'Is TaskFlow really free?', a: 'Yes! Our Free plan includes 3 projects and 10 tasks per project with no time limit.' },
  { q: 'Can I upgrade or downgrade anytime?', a: 'Absolutely. You can change your plan at any time from your account settings.' },
  { q: 'Is my data secure?', a: 'Yes. We use industry-standard encryption and security practices to protect your data.' },
  { q: 'Do you offer team discounts?', a: 'Yes, we offer special pricing for teams of 10 or more. Contact us for details.' },
];

export default function Landing() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div className="min-h-screen bg-white dark:bg-dark-bg">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-dark-card/80 backdrop-blur-lg border-b border-gray-200 dark:border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">T</span>
              </div>
              <span className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">TaskFlow</span>
            </Link>

            <div className="hidden md:flex items-center gap-6 lg:gap-8">
              <a href="#features" className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 transition-colors">Features</a>
              <a href="#pricing" className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 transition-colors">Pricing</a>
              <a href="#faq" className="text-sm text-gray-600 dark:text-gray-400 hover:text-primary-600 transition-colors">FAQ</a>
              <Link to="/login" className="btn-ghost text-sm">Sign In</Link>
              <Link to="/register" className="btn-primary text-sm">Get Started</Link>
            </div>

            <button onClick={() => setMobileMenu(!mobileMenu)} className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-bg">
              {mobileMenu ? <HiOutlineX className="w-5 h-5" /> : <HiOutlineMenu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="md:hidden border-t border-gray-200 dark:border-dark-border p-3 space-y-1">
            <a href="#features" onClick={() => setMobileMenu(false)} className="block px-4 py-2.5 rounded-lg text-sm hover:bg-gray-100 dark:hover:bg-dark-bg">Features</a>
            <a href="#pricing" onClick={() => setMobileMenu(false)} className="block px-4 py-2.5 rounded-lg text-sm hover:bg-gray-100 dark:hover:bg-dark-bg">Pricing</a>
            <a href="#faq" onClick={() => setMobileMenu(false)} className="block px-4 py-2.5 rounded-lg text-sm hover:bg-gray-100 dark:hover:bg-dark-bg">FAQ</a>
            <Link to="/login" onClick={() => setMobileMenu(false)} className="block px-4 py-2.5 rounded-lg text-sm hover:bg-gray-100 dark:hover:bg-dark-bg">Sign In</Link>
            <Link to="/register" onClick={() => setMobileMenu(false)} className="block px-4 py-2.5 rounded-lg bg-primary-600 text-white text-sm text-center font-medium">Get Started</Link>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 to-white dark:from-dark-bg dark:to-dark-card" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 md:py-28 lg:py-32">
          <div className="text-center max-w-3xl mx-auto">

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight">
              Manage projects{' '}
              <span className="text-primary-600">effortlessly</span>
            </h1>
            <p className="mt-4 sm:mt-6 text-base sm:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              TaskFlow is the modern project management tool that helps teams collaborate, track progress, and deliver results faster.
            </p>
            <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <Link to="/register" className="btn-primary text-base sm:text-lg px-6 sm:px-8 py-2.5 sm:py-3 flex items-center gap-2 w-full sm:w-auto justify-center">
                Start for Free
                <HiOutlineArrowRight className="w-5 h-5" />
              </Link>
              <a href="#features" className="btn-secondary text-base sm:text-lg px-6 sm:px-8 py-2.5 sm:py-3 w-full sm:w-auto text-center">
                Learn More
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 sm:py-20 bg-gray-50 dark:bg-dark-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">Everything you need</h2>
            <p className="mt-3 sm:mt-4 text-base sm:text-lg text-gray-600 dark:text-gray-400">Powerful features to help your team work better together</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {features.map((feature, i) => (
              <div key={i} className="card hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center mb-3 sm:mb-4">
                  <feature.icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-1.5 sm:mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 sm:py-20 bg-white dark:bg-dark-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">How it works</h2>
            <p className="mt-3 sm:mt-4 text-base sm:text-lg text-gray-600 dark:text-gray-400">Get started in three simple steps</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            {steps.map((step, i) => (
              <div key={i} className="text-center">
                <div className="w-14 h-14 sm:w-16 sm:h-16 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6">
                  <span className="text-white text-xl sm:text-2xl font-bold">{step.step}</span>
                </div>
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-2">{step.title}</h3>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-20 bg-gray-50 dark:bg-dark-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">Loved by teams worldwide</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            {testimonials.map((t, i) => (
              <div key={i} className="card">
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-4">"{t.content}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-primary-600 font-medium text-sm">{t.name.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white text-sm">{t.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-16 sm:py-20 bg-white dark:bg-dark-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">Simple, transparent pricing</h2>
            <p className="mt-3 sm:mt-4 text-base sm:text-lg text-gray-600 dark:text-gray-400">Choose the plan that works for your team</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8 max-w-5xl mx-auto">
            {pricing.map((plan, i) => (
              <div key={i} className={`card relative ${plan.popular ? 'border-2 border-primary-500 shadow-lg' : ''}`}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary-600 text-white text-xs font-medium px-3 py-1 rounded-full">
                    Most Popular
                  </div>
                )}
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">{plan.name}</h3>
                <div className="mt-3 sm:mt-4 mb-4 sm:mb-6">
                  <span className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">{plan.price}</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">/{plan.period}</span>
                </div>
                <ul className="space-y-2.5 sm:space-y-3 mb-6 sm:mb-8">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <HiOutlineCheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link to="/register" className={`block text-center py-2.5 rounded-lg font-medium transition-colors text-sm sm:text-base ${plan.popular ? 'bg-primary-600 text-white hover:bg-primary-700' : 'bg-gray-100 dark:bg-dark-bg text-gray-900 dark:text-white hover:bg-gray-200'}`}>
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 sm:py-20 bg-gray-50 dark:bg-dark-bg">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">Frequently asked questions</h2>
          </div>
          <div className="space-y-3 sm:space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="card !p-0">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between text-left px-4 sm:px-6 py-4">
                  <span className="font-medium text-sm sm:text-base text-gray-900 dark:text-white pr-4">{faq.q}</span>
                  <span className="text-xl sm:text-2xl text-gray-400 flex-shrink-0">{openFaq === i ? '−' : '+'}</span>
                </button>
                {openFaq === i && (
                  <div className="px-4 sm:px-6 pb-4 sm:pb-6">
                    <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20 bg-primary-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-3 sm:mb-4">Ready to get started?</h2>
          <p className="text-primary-100 text-base sm:text-lg mb-6 sm:mb-8">Join thousands of teams already using TaskFlow to work smarter.</p>
          <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-600 px-6 sm:px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors text-sm sm:text-base">
            Start for Free
            <HiOutlineArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">T</span>
              </div>
              <span className="text-white font-bold">TaskFlow</span>
            </div>
            <p className="text-sm">&copy; {new Date().getFullYear()} TaskFlow. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
