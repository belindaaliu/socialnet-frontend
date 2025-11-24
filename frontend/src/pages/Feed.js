// import React, { useState, useCallback, useEffect } from "react";
// import InfiniteScroll from "react-infinite-scroll-component";
// import api from "../services/api";
// import Post from "./Post";
// import CreatePost from "./CreatePost";

// const PAGE_SIZE = 3;

// export default function Feed() {
//   const [posts, setPosts] = useState([]);
//   const [offset, setOffset] = useState(0);
//   const [hasMore, setHasMore] = useState(true);
//   const [initialLoad, setInitialLoad] = useState(true); 
//   const [loading, setLoading] = useState(false);

//   const fetchMore = useCallback(async () => {
//     if (!initialLoad && !hasMore) return;

//     try {
//       const res = await api.get("/posts/all", {
//         params: {
//           limit: PAGE_SIZE,
//           offset: offset,
//         },
//       });

//       const data = res.data;

//       if (!data || data.length < PAGE_SIZE) {
//         setHasMore(false);
//       }
//       setPosts((prev) => [...prev, ...data]);
//       setOffset((prev) => prev + PAGE_SIZE);
//       setInitialLoad(false); 
//     } catch (error) {
//       console.error("Error loading posts from API:", error.response ? error.response.data : error.message);
//       setHasMore(false); 
//       setInitialLoad(false);
//     }
//   }, [offset, hasMore, initialLoad]);

//   useEffect(() => {
//     if (initialLoad) {
//       fetchMore();
//     }
//   }, [fetchMore, initialLoad]);

//   const addPostToTop = (post) => {
//     setPosts((prev) => [post, ...prev]);
//   };


//   const updatePostLike = (postId, likeCount, liked) => {
//     setPosts((prev) =>
//       prev.map((p) =>
//         p.id === postId ? { ...p, like_count: likeCount, liked } : p
//       )
//     );
//   };

//   const renderLoader = (
//     <div className="text-center py-3">
//       <div className="spinner-border text-primary" role="status">
//         <span className="visually-hidden">Loading...</span>
//       </div>
//     </div>
//   );

//   return (
//     <div className="container mt-4">
//       <div className="row">
//         {/* Left Sidebar */}
//         <div className="col-md-3">
//           <div className="mb-4">
//             <h5 className="mb-3">People You May Know</h5>
//             <div className="card mb-2 p-2">
//               <div className="d-flex align-items-center mb-2">
//                 <div
//                   className="rounded-circle bg-secondary me-2"
//                   style={{ width: 40, height: 40 }}
//                 ></div>
//                 <span className="fw-bold">User 1</span>
//               </div>
//               <div className="d-flex align-items-center mb-2">
//                 <div
//                   className="rounded-circle bg-secondary me-2"
//                   style={{ width: 40, height: 40 }}
//                 ></div>
//                 <span className="fw-bold">User 2</span>
//               </div>
//               <div className="d-flex align-items-center">
//                 <div
//                   className="rounded-circle bg-secondary me-2"
//                   style={{ width: 40, height: 40 }}
//                 ></div>
//                 <span className="fw-bold">User 3</span>
//               </div>
//             </div>
//           </div>

//           <div className="mb-4">
//             <h5 className="mb-3">Trending Topics</h5>
//             <div className="list-group">
//               <a href="#" className="list-group-item list-group-item-action">
//                 #Topic 1
//               </a>
//               <a href="#" className="list-group-item list-group-item-action">
//                 #Topic 2
//               </a>
//               <a href="#" className="list-group-item list-group-item-action">
//                 #Topic 3
//               </a>
//             </div>
//           </div>
//         </div>

//         {/* Center Feed: Post Creation & Infinite Scroll */}
//         <div className="col-md-6">
//           <div className="mb-4">
//             <CreatePost onCreated={addPostToTop} />
//           </div>

//           {posts.length === 0 && initialLoad ? (
//             renderLoader
//           ) : (
//             <InfiniteScroll
//               dataLength={posts.length}
//               next={fetchMore}
//               hasMore={hasMore}
//               loader={renderLoader}
//               endMessage={
//                 <p className="text-center text-muted py-3">
//                   <b>You've reached the end of the feed!</b>
//                 </p>
//               }
//               style={{ overflow: 'visible' }} 
//             >
//               {posts.map((p) => (
//                 <div className="mb-4" key={p.id}>
//                   <Post post={p} onLikeUpdate={updatePostLike} />
//                 </div>
//               ))}
//             </InfiniteScroll>
//           )}
//         </div>

//         {/* Right Sidebar */}
//         <div className="col-md-3">
//           <div className="mb-4">
//             <h5 className="mb-3">Friends Online</h5>
//             <div className="card p-2">
//               <div className="d-flex align-items-center mb-2">
//                 <div
//                   className="rounded-circle bg-success me-2"
//                   style={{ width: 30, height: 30 }}
//                 ></div>
//                 <span>Friend 1</span>
//               </div>
//               <div className="d-flex align-items-center mb-2">
//                 <div
//                   className="rounded-circle bg-success me-2"
//                   style={{ width: 30, height: 30 }}
//                 ></div>
//                 <span>Friend 2</span>
//               </div>
//               <div className="d-flex align-items-center">
//                 <div
//                   className="rounded-circle bg-success me-2"
//                   style={{ width: 30, height: 30 }}
//                 ></div>
//                 <span>Friend 3</span>
//               </div>
//             </div>
//           </div>
//           {/* AI Assistant */}
//           <div className="mb-4">
//             <h5 className="mb-3">AI Assistant</h5>
//             <div className="card p-3">
//               <p className="mb-2">Ask me Anything</p>
//               <input
//                 type="text"
//                 className="form-control mb-2"
//                 placeholder="Type your question"
//               />
//               <button className="btn btn-primary w-100">Ask</button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

import React, { useState, useCallback, useEffect } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import api from "../services/api";
import Post from "./Post";
import CreatePost from "./CreatePost";

const PAGE_SIZE = 3;

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false); 

  const fetchMore = useCallback(async () => {
    
    if (loading || !hasMore) return;
    
    setLoading(true);

    try {
      const res = await api.get("/posts/all", {
        params: {
          limit: PAGE_SIZE,
          offset: offset,
        },
      });

      const data = res.data;

      if (!data || data.length < PAGE_SIZE) {
        setHasMore(false);
      }
      
      setPosts((prev) => [...prev, ...data]);
      setOffset((prev) => prev + PAGE_SIZE);
      
    } catch (error) {
      console.error("Error loading posts from API:", error.response ? error.response.data : error.message);
      setHasMore(false); 
    } finally {
      setLoading(false);
    }
  }, [offset, hasMore, loading]);

  
  useEffect(() => {
    if (posts.length === 0 && offset === 0) {
        fetchMore();
    }
  }, []); 

  const addPostToTop = (post) => {
  if (post.status === "flagged") {
    alert("Your post has been flagged for admin review and will not be visible until approved.");
    return;
  }
  setPosts((prev) => [post, ...prev]);
};



  const updatePostLike = (postId, likeCount, liked) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, like_count: likeCount, liked } : p
      )
    );
  };

  const renderLoader = (
    <div className="text-center py-3">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );

  return (
    <div className="container mt-4">
      <div className="row">
        {/* Left Sidebar */}
        <div className="col-md-3">
          <div className="mb-4">
            <h5 className="mb-3">People You May Know</h5>
            <div className="card mb-2 p-2">
              <div className="d-flex align-items-center mb-2">
                <div
                  className="rounded-circle bg-secondary me-2"
                  style={{ width: 40, height: 40 }}
                ></div>
                <span className="fw-bold">User 1</span>
              </div>
              <div className="d-flex align-items-center mb-2">
                <div
                  className="rounded-circle bg-secondary me-2"
                  style={{ width: 40, height: 40 }}
                ></div>
                <span className="fw-bold">User 2</span>
              </div>
              <div className="d-flex align-items-center">
                <div
                  className="rounded-circle bg-secondary me-2"
                  style={{ width: 40, height: 40 }}
                ></div>
                <span className="fw-bold">User 3</span>
              </div>
            </div>
          </div>

          <div className="mb-4">
            <h5 className="mb-3">Trending Topics</h5>
            <div className="list-group">
              <a href="#" className="list-group-item list-group-item-action">
                #Topic 1
              </a>
              <a href="#" className="list-group-item list-group-item-action">
                #Topic 2
              </a>
              <a href="#" className="list-group-item list-group-item-action">
                #Topic 3
              </a>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="mb-4">
            <CreatePost onCreated={addPostToTop} />
          </div>

          {posts.length === 0 && loading ? (
            renderLoader
          ) : (
            <InfiniteScroll
              dataLength={posts.length}
              next={fetchMore}
              hasMore={hasMore}
              loader={hasMore && loading ? renderLoader : null} 
              endMessage={
                <p className="text-center text-muted py-3">
                  <b>You've reached the end of the feed!</b>
                </p>
              }
              style={{ overflow: 'visible' }} 
            >
              {posts.map((p) => (
                <div className="mb-4" key={p.id}>
                  <Post post={p} onLikeUpdate={updatePostLike} />
                </div>
              ))}
            </InfiniteScroll>
          )}
          
          {posts.length === 0 && !loading && !hasMore && (
            <p className="text-center text-muted py-5">
              No posts found. Be the first to post!
            </p>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="col-md-3">
          <div className="mb-4">
            <h5 className="mb-3">Friends Online</h5>
            <div className="card p-2">
              <div className="d-flex align-items-center mb-2">
                <div
                  className="rounded-circle bg-success me-2"
                  style={{ width: 30, height: 30 }}
                ></div>
                <span>Friend 1</span>
              </div>
              <div className="d-flex align-items-center mb-2">
                <div
                  className="rounded-circle bg-success me-2"
                  style={{ width: 30, height: 30 }}
                ></div>
                <span>Friend 2</span>
              </div>
              <div className="d-flex align-items-center">
                <div
                  className="rounded-circle bg-success me-2"
                  style={{ width: 30, height: 30 }}
                ></div>
                <span>Friend 3</span>
              </div>
            </div>
          </div>
          {/* AI Assistant */}
          <div className="mb-4">
            <h5 className="mb-3">AI Assistant</h5>
            <div className="card p-3">
              <p className="mb-2">Ask me Anything</p>
              <input
                type="text"
                className="form-control mb-2"
                placeholder="Type your question"
              />
              <button className="btn btn-primary w-100">Ask</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}