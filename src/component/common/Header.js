import React from "react";
import SearchBar from "./SearchBar";    

 
export default function Header({
  title = "Issue Tracking System",
  onSearchIssue,
}) {
  return (
    <>
      <style>{`
        .its-header{
          background: var(--header-bg);
          border-bottom:2px solid var(--header-border);
          height:64px;
          display:flex;
          align-items:center;
          position:fixed;
          left:0;
          top:0;
          width:100%;
          z-index:1050;
        }
        .its-title{
          color: var(--text);
          font-weight:800;
          letter-spacing:.2px;
          font-size:1.6rem;
          white-space:nowrap;
          position: absolute;
          right: 20px;
          top: 50%;
          transform: translateY(-50%);
        }
        .its-searchWrap{
          /* pin search box to the left area (after sidebar) */
          position: absolute;
          left: calc(280px + 16px);
          top: 50%;
          transform: translateY(-50%);
          flex: 0 0 380px;
          width: 380px;
          max-width: 440px;
        }

        @media (max-width: 920px) {
          /* on narrow screens place search near the left edge */
          .its-searchWrap{ left: 16px; width: min(320px, 72%); }
          .its-title{ right: 12px; }
        }
      `}</style>
 
      <header className="its-header">
        <div className="container-fluid px-3">
          <div className="d-flex align-items-center justify-content-between gap-3">
            <div className="its-searchWrap">
              <SearchBar onSearch={onSearchIssue} />
            </div>
 
            <div className="its-title text-truncate">{title}</div>
          </div>
        </div>
      </header>
    </>
  );
}
 