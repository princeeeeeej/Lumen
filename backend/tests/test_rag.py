import unittest
from unittest.mock import patch

from src.rag import graph


class ChatTests(unittest.TestCase):
    def setUp(self):
        def mock(name):
            target = patch.object(graph, name)
            self.addCleanup(target.stop)
            return target.start()

        self.embed = mock("embed_texts")
        self.embed.return_value = [[1]]
        self.query = mock("query_store")
        self.query.return_value = {
            "documents": [["Weather forecast", "Email is like a postcard"]],
            "metadatas": [[{"page_number": 61}, {"page_number": 184}]],
        }
        self.grade = mock("get_llm_client").return_value.chat.completions.create
        self.message = self.grade.return_value.choices[0].message
        self.message.content = '{"ids":[2, 2, 99, -1, true, "1"]}'
        self.stream = mock("generate_answer_stream")
        self.stream.return_value = ["A ", "postcard"]
        self.answer = mock("generate_answer")
        self.answer.return_value = "A postcard"

    def test_one_grade_and_valid_sources(self):
        events = list(graph.run_rag_stream("What analogy?", 7))
        self.grade.assert_called_once()
        self.assertEqual(events[-1]["content"], [184])
        self.assertEqual(self.stream.call_args.args[0], "Email is like a postcard")

    def test_history_search_preserves_document_scope(self):
        history = [{"role": "assistant", "content": "A postcard"}]
        self.embed.return_value = [[1], [2]]
        list(graph.run_rag_stream("Why?", 7, history))
        queries = self.embed.call_args.args[0]
        self.assertEqual(queries[0], "Why?")
        self.assertIn("postcard", queries[1])
        self.assertEqual(self.query.call_count, 2)
        for call in self.query.call_args_list:
            self.assertEqual(call.kwargs["document_id"], 7)

    def test_no_evidence_skips_generation(self):
        self.message.content = '{"ids":[]}'
        events = list(graph.run_rag_stream("Parking price?", 7))
        self.stream.assert_not_called()
        self.assertEqual(events[0]["content"], graph.NO_ANSWER)
        self.assertEqual(events[-1]["content"], [])

    def test_abstention_after_grading(self):
        self.stream.return_value = [graph.NO_ANSWER[:8], graph.NO_ANSWER[8:]]
        self.answer.return_value = graph.NO_ANSWER
        events = list(graph.run_rag_stream("Parking price?", 7))
        self.assertEqual(events[-1]["content"], [])
        result = graph.build_rag_graph().invoke({"question": "Parking price?", "document_id": 7})
        self.assertEqual(result["sources"], [])

    def test_greeting_skips_retrieval(self):
        result = graph.build_rag_graph().invoke({"question": "Hi", "document_id": 7})
        self.assertEqual(result["answer"], graph.GREETING)
        self.embed.assert_not_called()
