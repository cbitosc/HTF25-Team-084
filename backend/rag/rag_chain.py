"""from langchain_groq import ChatGroq
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser
from typing import List, Tuple
import os
from dotenv import load_dotenv
load_dotenv()
import os
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

llm = ChatGroq(model_name="llama-3.3-70b-versatile", groq_api_key=GROQ_API_KEY, temperature=0.3)  # Updated to non-deprecated model

prompt = PromptTemplate.from_template(
    "Use the following context to answer the question. If not in context, say 'Hey'\n"
    "Context: {context}\nQuestion: {question}\nAnswer:"
)

chain = prompt | llm | StrOutputParser()

def rag_query(question: str, chunks: List[str]) -> Tuple[str, List[str]]:
    context = "\n\n".join(chunks)
    answer = chain.invoke({"context": context, "question": question})
    return answer, chunks[:3]
"""