import { useState, useEffect } from 'react'
import { getCurrentUserId } from '@/utils/auth'
import { getCommunityProfile, type CommunityProfileResponse } from '@/lib/profile-api'

export const useCommunityProfile = () => {
    const [profile, setProfile] = useState<CommunityProfileResponse | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const userId = getCurrentUserId()

    const fetchProfile = async () => {
        if (!userId) return

        setLoading(true)
        setError(null)

        try {
            console.log('🔄 [useCommunityProfile] 프로필 로딩 시작:', userId)
            const profileData = await getCommunityProfile(userId, userId)
            console.log('✅ [useCommunityProfile] 프로필 로딩 성공:', profileData)
            setProfile(profileData)
        } catch (err) {
            console.error('❌ [useCommunityProfile] 프로필 로드 에러:', err)
            setError(err instanceof Error ? err.message : '프로필 로드에 실패했습니다')

            // 🔥 기본 프로필 설정
            setProfile({
                id: 0,
                userId: userId,
                displayName: "사용자",
                bio: "",
                profileImageUrl: "/placeholder_person.svg",
                isPublic: true,
                allowFollow: true,
                postsCount: 0,
                followersCount: 0,
                followingCount: 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            })

            // 개발 환경에서만 추가 로그
            if (process.env.NODE_ENV === 'development') {
                console.log('⚠️ 백엔드 서버 연결 실패. 기본 프로필을 사용합니다.')
                console.log('백엔드 서버(localhost:8080)가 실행 중인지 확인해주세요.')
            }
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchProfile()
    }, [userId])

    return {
        profile,
        loading,
        error,
        refetch: fetchProfile
    }
}
