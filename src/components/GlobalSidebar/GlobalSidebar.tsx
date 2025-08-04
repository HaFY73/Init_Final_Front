'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Link2,
  FileText,
  PenTool,
  Calendar,
  Users,
  Sun,
  Moon,
  Menu,
  X,
/*  // 🔥 커뮤니티 서브메뉴 아이콘 추가
  Rss,
  Bookmark,
  MessageCircle,
  UserCheck,
  Edit3*/
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import styles from './GlobalSidebar.module.css';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}

/*// 🔥 커뮤니티 서브메뉴 인터페이스 추가
interface CommunitySubMenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}*/

interface UserProfile {
  name: string;
  email: string;
  avatar?: string;
}

export default function GlobalSidebar() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const pathname = usePathname();
  const { userId } = useAuth();

  const menuItems: MenuItem[] = [
    { id: 'dashboard', label: '이력 관리 홈', icon: Home, href: '/dashboard' },
    { id: 'spec-management', label: '스펙 관리', icon: Link2, href: '/spec-management' },
    { id: 'resume', label: '이력서 작성', icon: FileText, href: '/resume' },
    { id: 'introduce', label: '자소서 작성', icon: PenTool, href: '/introduce' },
    {
      id: 'calendar',
      label: '공고 캘린더',
      icon: Calendar,
      href: userId ? `/job-calendar/${userId}` : '/login'
    },
    { id: 'community', label: '커뮤니티', icon: Users, href: '/community' },
  ];

/*  // 🔥 커뮤니티 서브메뉴 정의
  const communitySubMenuItems: CommunitySubMenuItem[] = [
    { id: 'feed', label: '피드', icon: Rss, href: '/community/feed' },
    { id: 'write', label: '글쓰기', icon: Edit3, href: '/community/write' },
    { id: 'bookmark', label: '저장한 글', icon: Bookmark, href: '/community/bookmark' },
    { id: 'reply', label: '내 댓글', icon: MessageCircle, href: '/community/reply' },
    { id: 'follow', label: '팔로우', icon: UserCheck, href: '/community/follow' },
  ];*/

  // 🔥 커뮤니티 관련 페이지 체크 함수
  const isCommunityPage = (path: string) => {
    return path.startsWith('/community');
  };

  // 🔥 현재 페이지가 커뮤니티 관련인지 확인
  const isCurrentlyCommunityPage = isCommunityPage(pathname);

  // 화면 크기 체크
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth > 768) {
        setIsMobileMenuOpen(false);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    setIsMounted(true);
    loadUserProfile();
    loadThemePreference();
  }, []);

  useEffect(() => {
    if (isMounted) {
      loadThemePreference();
    }
  }, [pathname, isMounted]);

  // 모바일에서 메뉴 선택 시 자동으로 닫기
  useEffect(() => {
    if (isMobile && isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
  }, [pathname]);

  // 모바일 메뉴 열려있을 때 body 스크롤 막기
  useEffect(() => {
    if (isMobile && isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobile, isMobileMenuOpen]);

  const getCookie = (name: string): string | null => {
    try {
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) {
        return parts.pop()?.split(';').shift() || null;
      }
      return null;
    } catch (error) {
      return null;
    }
  };

  const loadUserProfile = () => {
    try {
      const userName = localStorage.getItem('userName') || getCookie('userName');
      const userEmail = localStorage.getItem('userEmail') || getCookie('userEmail');

      if (userName && userName.trim() && userName !== 'undefined') {
        setUserProfile({
          name: decodeURIComponent(userName),
          email: userEmail && userEmail !== 'undefined' ? decodeURIComponent(userEmail) : '환영합니다!'
        });
      } else {
        setUserProfile(null);
      }
    } catch (error) {
      setUserProfile(null);
    }
  };

  const loadThemePreference = () => {
    try {
      const savedTheme = localStorage.getItem('theme');
      const hasCurrentDarkClass = document.documentElement.classList.contains('dark');

      console.log('🎨 Theme check:', { savedTheme, hasCurrentDarkClass, pathname });

      const shouldBeDark = savedTheme === 'dark' || hasCurrentDarkClass;

      if (shouldBeDark) {
        setIsDarkMode(true);
        document.documentElement.classList.add('dark');
      } else {
        setIsDarkMode(false);
        document.documentElement.classList.remove('dark');
      }
    } catch (error) {
      console.error('❌ Theme load error:', error);
    }
  };

  const toggleTheme = () => {
    const newDarkMode = !isDarkMode;
    console.log('🔄 Toggling theme:', { from: isDarkMode, to: newDarkMode });

    setIsDarkMode(newDarkMode);

    if (newDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }

    window.dispatchEvent(new StorageEvent('storage', {
      key: 'theme',
      newValue: newDarkMode ? 'dark' : 'light',
      storageArea: localStorage
    }));
  };

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'theme' && e.newValue) {
        const isDark = e.newValue === 'dark';
        setIsDarkMode(isDark);
        document.documentElement.classList.toggle('dark', isDark);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleLogout = () => {
    try {
      [
        'userId', 'userName', 'userEmail', 'name', 'email',
        'token', 'refreshToken', 'authToken', 'accessToken',
        'loginTime', 'sessionId', 'userInfo'
      ].forEach(key => localStorage.removeItem(key));
      sessionStorage.clear();
      [
        'userId', 'userName', 'userEmail', 'name', 'email',
        'token', 'refreshToken', 'authToken', 'accessToken',
        'JSESSIONID', 'sessionId'
      ].forEach(cookieName => {
        document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
      });
      setUserProfile(null);
      window.location.href = '/login';
    } catch (error) {
      window.location.href = '/login';
    }
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  if (!isMounted) {
    return (
        <>
          {/* 모바일 메뉴 버튼 - 로딩 중에도 보이도록 */}
          <button className={styles.mobileMenuButton} style={{ opacity: 0 }}>
            <Menu />
          </button>
          <aside className={styles.sidebar}>
            <div className={styles.header}>
              <div className={styles.logo}>
                <span className={styles.logoText}>Init</span>
              </div>
            </div>
            <div className="flex items-center justify-center h-full">
              <div className="animate-pulse text-gray-400">Loading...</div>
            </div>
          </aside>
        </>
    );
  }

  if (!userProfile) {
    return (
        <>
          <button className={styles.mobileMenuButton} style={{ opacity: 0 }}>
            <Menu />
          </button>
          <aside className={`${styles.sidebar} ${isDarkMode ? styles.dark : ''}`}>
            <div className={styles.header}>
              <div className={styles.logo}>
                <span className={styles.logoText}>Init</span>
              </div>
            </div>
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6366f1] mx-auto mb-4"></div>
                <p className="text-gray-600">사용자 정보 로딩 중...</p>
              </div>
            </div>
          </aside>
        </>
    );
  }

  return (
      <>
        {/* 모바일 메뉴 버튼 */}
        <button
            className={`${styles.mobileMenuButton} ${isDarkMode ? styles.dark : ''}`}
            onClick={toggleMobileMenu}
            aria-label="메뉴 열기/닫기"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* 모바일 오버레이 */}
        {isMobile && isMobileMenuOpen && (
            <div
                className={styles.mobileOverlay}
                onClick={() => setIsMobileMenuOpen(false)}
            />
        )}

        {/* 사이드바 */}
        <aside className={`
        ${styles.sidebar} 
        ${isDarkMode ? styles.dark : ''} 
        ${isMobile && isMobileMenuOpen ? styles.mobileOpen : ''}
        ${isMobile && !isMobileMenuOpen ? styles.mobileHidden : ''}
      `}>
          <div className={styles.header}>
            <div className={styles.logo}>
              <span className={styles.logoText}>Init</span>
            </div>
            <div className={styles.headerControls}>
              <button className={styles.themeToggle} onClick={toggleTheme}>
                {isDarkMode ? <Sun className={styles.themeIcon} /> : <Moon className={styles.themeIcon} />}
              </button>
              {/* 모바일에서는 닫기 버튼도 추가 */}
              {isMobile && (
                  <button
                      className={styles.mobileCloseButton}
                      onClick={() => setIsMobileMenuOpen(false)}
                      aria-label="메뉴 닫기"
                  >
                    <X className={styles.themeIcon} />
                  </button>
              )}
            </div>
          </div>

          <nav className={styles.nav}>
            <ul className={styles.menuList}>
              {menuItems.map((item) => {
                // 🔥 수정된 활성화 로직
                let isActive = false;
                
                if (item.id === 'community') {
                  // 커뮤니티 메뉴는 모든 커뮤니티 관련 페이지에서 활성화
                  isActive = isCurrentlyCommunityPage;
                } else if (item.id === 'calendar') {
                  // 캘린더 메뉴는 job-calendar로 시작하는 모든 페이지에서 활성화
                  isActive = pathname.startsWith('/job-calendar');
                } else {
                  // 다른 메뉴들은 정확한 경로 매칭
                  isActive = pathname === item.href;
                }

                const Icon = item.icon;
                return (
                    <li key={item.id} className={styles.menuItem}>
                      <Link href={item.href} className={`${styles.menuLink} ${isActive ? styles.active : ''}`}>
                        <Icon className={styles.menuIcon} />
                        <span className={styles.menuLabel}>{item.label}</span>
                        {isActive && <div className={styles.activeIndicator} />}
                      </Link>

                      {/* 🔥 커뮤니티 서브메뉴 추가 */}
                      {/*{item.id === 'community' && isCurrentlyCommunityPage && (
                        <ul className={styles.subMenuList}>
                          {communitySubMenuItems.map((subItem) => {
                            const isSubActive = pathname === subItem.href || 
                              (subItem.href === '/community/feed' && pathname === '/community');
                            const SubIcon = subItem.icon;
                            
                            return (
                              <li key={subItem.id} className={styles.subMenuItem}>
                                <Link 
                                  href={subItem.href} 
                                  className={`${styles.subMenuLink} ${isSubActive ? styles.subActive : ''}`}
                                >
                                  <SubIcon className={styles.subMenuIcon} />
                                  <span className={styles.subMenuLabel}>{subItem.label}</span>
                                  {isSubActive && <div className={styles.subActiveIndicator} />}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}*/}
                    </li>
                );
              })}
            </ul>
          </nav>

          <div className={styles.userProfile}>
            <div className={styles.userInfo}>
              <div className={styles.avatar}>
                {userProfile.avatar ? (
                    <Image src={userProfile.avatar} alt={userProfile.name} width={40} height={40} className={styles.avatarImage} />
                ) : (
                    <div className={styles.avatarPlaceholder}>
                      {userProfile.name.charAt(0).toUpperCase()}
                    </div>
                )}
              </div>
              <div className={styles.userDetails}>
                <div className={styles.userName}>{userProfile.name}</div>
                <div className={styles.userEmail}>{userProfile.email}</div>
              </div>
            </div>
          </div>

          <div className={styles.logoutSection}>
            <button className={styles.logoutButton} onClick={handleLogout}>
              로그아웃
            </button>
          </div>
        </aside>
      </>
  );
}