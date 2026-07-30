"""Agent package exports loaded lazily to keep AI integrations acyclic."""


def __getattr__(name):
	if name == "agent_core":
		from .core import ZiggyAgent

		value = ZiggyAgent()
		globals()[name] = value
		return value
	raise AttributeError(name)


