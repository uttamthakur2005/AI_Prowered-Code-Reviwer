import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import remarkGfm from 'remark-gfm'
import 'highlight.js/styles/github-dark.css'

const markdownComponents = {
  pre: ({ children, ...props }) => (
    <pre
      {...props}
      className="my-4 overflow-x-auto rounded-lg border border-slate-700 bg-[#0d1117] p-4 text-sm leading-6"
    >
      {children}
    </pre>
  ),
  code: ({ children, className, ...props }) => {
    const isHighlighted = className?.includes('hljs') || className?.includes('language-')

    return (
      <code
        {...props}
        className={`${className || ''} ${
          isHighlighted
            ? 'font-mono'
            : 'rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.9em] text-slate-800'
        }`}
      >
        {children}
      </code>
    )
  },
}

function ReviewOutput({ review }) {
  return (
    <div className="max-w-none flex-1 overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 text-base leading-7 [&_h1]:mb-3 [&_h1]:mt-6 [&_h1]:text-2xl [&_h1]:font-extrabold [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-extrabold [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-extrabold [&_li]:my-1.5 [&_p]:my-3 [&_pre]:text-sm [&_strong]:font-extrabold [&_ul]:my-3">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={markdownComponents}
      >
        {review}
      </ReactMarkdown>
    </div>
  )
}

export default ReviewOutput
