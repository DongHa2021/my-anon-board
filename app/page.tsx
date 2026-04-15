"use client"

import { useEffect, useState } from "react"
import { createClient } from "@supabase/supabase-js"

// Supabase 연결 설정
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function Home() {
  const [posts, setPosts] = useState<any[]>([])
  const [nickname, setNickname] = useState("")
  const [content, setContent] = useState("")

  // 1. 글 가져오기 함수
  const fetchPosts = async () => {
    const { data } = await supabase.from("posts").select("*").order("created_at", { ascending: false })
    if (data) setPosts(data)
  }

  useEffect(() => { fetchPosts() }, [])

  // 2. 글 쓰기 함수
  const handleSubmit = async () => {
    if (!content) return alert("내용을 입력하세요!")
    const { error } = await supabase.from("posts").insert([{ nickname: nickname || "익명", content }])
    if (error) alert("실패!")
    else {
      setNickname(""); setContent("");
      fetchPosts(); // 새로고침 없이 목록 업데이트
    }
  }

  return (
    <main className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8 text-center text-gray-800">익명 게시판</h1>
      
      <div className="bg-white shadow-md rounded-lg p-6 mb-8 border border-gray-200">
        <div className="space-y-4">
          <input 
            value={nickname} onChange={(e) => setNickname(e.target.value)}
            placeholder="닉네임 (익명)" 
            className="w-full p-2 border border-gray-300 rounded"
          />
          <textarea 
            value={content} onChange={(e) => setContent(e.target.value)}
            placeholder="무슨 생각을 하고 계신가요?" 
            className="w-full p-2 border border-gray-300 rounded"
          />
          <button onClick={handleSubmit} className="w-full bg-blue-600 text-white py-2 rounded font-bold">
            등록하기
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {posts.map((post) => (
          <div key={post.id} className="bg-white p-5 rounded-lg shadow border border-gray-100">
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-blue-600">{post.nickname}</span>
              <span className="text-xs text-gray-400">{new Date(post.created_at).toLocaleString()}</span>
            </div>
            <p className="text-gray-700">{post.content}</p>
          </div>
        ))}
      </div>
    </main>
  )
}