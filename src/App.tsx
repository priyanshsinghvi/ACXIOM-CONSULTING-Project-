import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { SignUp } from './pages/SignUp';
import { AdminHome } from './pages/AdminHome';
import { UserHome } from './pages/UserHome';
import { TransactionsMenu } from './pages/transactions/TransactionsMenu';
import { BookAvailability } from './pages/transactions/BookAvailability';
import { BookIssue } from './pages/transactions/BookIssue';
import { ReturnBook } from './pages/transactions/ReturnBook';
import { PayFine } from './pages/transactions/PayFine';
import { ReportsMenu } from './pages/reports/ReportsMenu';
import { BooksReport } from './pages/reports/BooksReport';
import { MoviesReport } from './pages/reports/MoviesReport';
import { MembershipsReport } from './pages/reports/MembershipsReport';
import { ActiveIssuesReport } from './pages/reports/ActiveIssuesReport';
import { OverdueReport } from './pages/reports/OverdueReport';
import { IssueRequestsReport } from './pages/reports/IssueRequestsReport';
import { MaintenanceMenu } from './pages/maintenance/MaintenanceMenu';
import { MembershipManagement } from './pages/maintenance/MembershipManagement';
import { BooksMoviesManagement } from './pages/maintenance/BooksMoviesManagement';
import { UserManagement } from './pages/maintenance/UserManagement';
import { Book } from './types';

function AppContent() {
  const { user, isLoading } = useAuth();
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [returnIssueId, setReturnIssueId] = useState('');
  const [showSignUp, setShowSignUp] = useState(false);

  useEffect(() => {
    // Check URL hash for signup
    const handleHashChange = () => {
      if (window.location.hash === '#signup') {
        setShowSignUp(true);
      } else {
        setShowSignUp(false);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-600">Loading application...</p>
      </div>
    );
  }

  if (!user) {
    if (showSignUp) {
      return (
        <SignUp
          onSignUpSuccess={() => {
            window.location.hash = '';
            setShowSignUp(false);
          }}
          onBackToLogin={() => {
            window.location.hash = '';
            setShowSignUp(false);
          }}
        />
      );
    }
    return <Login onLoginSuccess={() => setCurrentPage('home')} />;
  }

  const goHome = () => {
    setCurrentPage('home');
    setSelectedBook(null);
    setReturnIssueId('');
  };

  const navigate = (page: string) => {
    setCurrentPage(page);
    setSelectedBook(null);
    setReturnIssueId('');
  };

  const handleIssueBook = (book: Book) => {
    setSelectedBook(book);
    setCurrentPage('issue');
  };

  const handlePayFine = (issueId: string) => {
    setReturnIssueId(issueId);
    setCurrentPage('fine');
  };

  if (currentPage === 'home') {
    return user.is_admin ? (
      <AdminHome onNavigate={navigate} />
    ) : (
      <UserHome onNavigate={navigate} />
    );
  }

  if (currentPage === 'transactions') {
    return <TransactionsMenu onNavigate={navigate} onBack={goHome} />;
  }

  if (currentPage === 'availability') {
    return (
      <BookAvailability
        onBack={() => navigate('transactions')}
        onHome={goHome}
        onIssueBook={handleIssueBook}
      />
    );
  }

  if (currentPage === 'issue') {
    return (
      <BookIssue
        onBack={() => navigate('transactions')}
        onHome={goHome}
        preSelectedBook={selectedBook}
      />
    );
  }

  if (currentPage === 'return') {
    return (
      <ReturnBook
        onBack={() => navigate('transactions')}
        onHome={goHome}
        onPayFine={handlePayFine}
      />
    );
  }

  if (currentPage === 'fine') {
    return (
      <PayFine
        onBack={() => navigate('transactions')}
        onHome={goHome}
        issueId={returnIssueId}
      />
    );
  }

  if (currentPage === 'reports') {
    return <ReportsMenu onNavigate={navigate} onBack={goHome} />;
  }

  if (currentPage === 'books') {
    return <BooksReport onBack={() => navigate('reports')} onHome={goHome} />;
  }

  if (currentPage === 'movies') {
    return <MoviesReport onBack={() => navigate('reports')} onHome={goHome} />;
  }

  if (currentPage === 'memberships') {
    return <MembershipsReport onBack={() => navigate('reports')} onHome={goHome} />;
  }

  if (currentPage === 'active-issues') {
    return <ActiveIssuesReport onBack={() => navigate('reports')} onHome={goHome} />;
  }

  if (currentPage === 'overdue') {
    return <OverdueReport onBack={() => navigate('reports')} onHome={goHome} />;
  }

  if (currentPage === 'requests') {
    return <IssueRequestsReport onBack={() => navigate('reports')} onHome={goHome} />;
  }

  if (user.is_admin) {
    if (currentPage === 'maintenance') {
      return <MaintenanceMenu onNavigate={navigate} onBack={goHome} />;
    }

    if (currentPage === 'membership') {
      return <MembershipManagement onBack={() => navigate('maintenance')} onHome={goHome} />;
    }

    if (currentPage === 'books-movies') {
      return <BooksMoviesManagement onBack={() => navigate('maintenance')} onHome={goHome} />;
    }

    if (currentPage === 'user') {
      return <UserManagement onBack={() => navigate('maintenance')} onHome={goHome} />;
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <p className="text-gray-600">Page not found</p>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
