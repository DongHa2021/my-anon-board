"use client";

import { useEffect, useState } from "react";
import { createClient } from '@supabase/supabase-js'

// 아래 URL과 KEY는 아까 쓰신 본인 것으로 넣으세요!
const supabaseUrl = 'https://ivyyjmwujuhxsyiqxiuu.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml2eXlqbXd1anVoeHN5aXF4aXV1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYxNzk0MjcsImV4cCI6MjA5MTc1NTQyN30.jRvfp-k_ehkr4V-qLu_vuzn_opj6F6hWwn4ruoeB8qY' 
const supabase = createClient(supabaseUrl, supabaseKey)

export default function AnonBoard() {
  const [posts, setPosts] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false); // 로딩 상태 추가

  const fetchPosts = async () => {
    try {
      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      if (data) setPosts(data);
    } catch (error) {
      console.error("데이터 불러오기 실패:", error);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 1. 유효성 검사
    if (!title.trim() || !content.trim()) {
      alert("제목과 내용을 모두 입력해주세요!");
      return;
    }

    if (isSubmitting) return; // 중복 클릭 방지

    try {
      setIsSubmitting(true);
      console.log("데이터 전송 시도 중...", { title, content });

      // 2. 데이터 삽입 (likes는 0으로 명시)
      const { error } = await supabase
        .from("posts")
        .insert([{ 
          title: title.trim(), 
          content: content.trim(), 
          likes: 0 
        }]);

      if (error) throw error;

      console.log("게시 성공!");
      setTitle("");
      setContent("");
      await fetchPosts(); // 목록 새로고침
    } catch (error: any) {
      console.error("게시 실패 에러:", error.message);
      alert("게시에 실패했습니다: " + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLike = async (id: number, currentLikes: number) => {
    try {
      const { error } = await supabase
        .from("posts")
        .update({ likes: (currentLikes || 0) + 1 })
        .eq("id", id);
      
      if (error) throw error;
      await fetchPosts();
    } catch (error: any) {
      console.error("좋아요 실패:", error.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-10 font-sans">
      <nav className="sticky top-0 bg-white border-b border-gray-200 py-3 mb-8 z-10">
        <div className="max-w-lg mx-auto px-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500">
            InstaBoard
          </h1>
        </div>
      </nav>

      <main className="max-w-lg mx-auto px-4">
        <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-lg p-4 mb-8 shadow-sm">
          <input
            type="text"
            placeholder="제목을 입력하세요..."
            className="w-full mb-3 border-none focus:ring-0 text-lg font-semibold outline-none"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            placeholder="무슨 생각을 하고 계신가요?"
            className="w-full border-none focus:ring-0 resize-none mb-3 outline-none"
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <button 
            type="submit"
            disabled={isSubmitting}
            className={`w-full text-white font-bold py-2 rounded-lg transition ${
              isSubmitting ? "bg-gray-400" : "bg-blue-500 hover:bg-blue-600"
            }`}
          >
            {isSubmitting ? "게시 중..." : "게시"}
          </button>
        </form>

        <div className="space-y-6">
          {posts.length === 0 ? (
            <p className="text-center text-gray-500">아직 게시물이 없습니다.</p>
          ) : (
            posts.map((post) => (
              <div key={post.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                <div className="p-4 flex items-center border-b border-gray-50">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 to-purple-600 mr-3" />
                  <span className="font-bold text-sm">{post.title}</span>
                </div>
                <div className="p-4 min-h-[100px]">
                  <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">{post.content}</p>
                </div>
                <div className="p-4 border-t border-gray-50">
                  <div className="flex items-center gap-4 mb-2">
                    <button 
                      onClick={() => handleLike(post.id, post.likes)}
                      className="hover:scale-110 transition active:scale-95 text-2xl"
                    >
                      ❤️
                    </button>
                  </div>
                  <p className="text-sm font-bold mb-1">좋아요 {post.likes || 0}개</p>
                  <p className="text-[10px] text-gray-400 uppercase">
                    {new Date(post.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}