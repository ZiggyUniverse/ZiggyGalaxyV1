#!/usr/bin/env python3
"""
ZiggyMax System Health & Function Connectivity Test
Validates all major functions and telemetry connections.
"""

import os
import json
import sys
from datetime import datetime

# Add backend to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

try:
    from backend.config import settings
    from backend.logger import logger
    from backend.voice import voice_engine
    from backend.ai.openai_client import openai_reasoner
    from backend.blockchain.alchemy_client import blockchain_client
    from backend.agent.memory import memory
    from backend.agent.task_engine import task_engine
    from backend.agent.mission import mission_engine
    from backend.agent.cognitive_state import cognitive_state
    from backend.agent.engineer import ziggy_engineer
    from backend.agent.optimizer import ziggy_optimizer
    from backend.integrations import integration_status, improvement_policy
    
except ImportError as e:
    print(f"❌ Import error: {e}")
    sys.exit(1)


def print_header(text):
    """Print formatted header."""
    print(f"\n{'='*70}")
    print(f"  {text}")
    print(f"{'='*70}\n")


def test_config():
    """Test configuration loading."""
    print_header("🔧 CONFIGURATION TEST")
    
    checks = {
        "Environment": settings.ENVIRONMENT,
        "Port": settings.PORT,
        "Host": settings.HOST,
        "Database": "✓ Configured" if settings.DATABASE_URL else "❌ Missing",
        "OpenAI API Key": "✓ Loaded" if settings.OPENAI_API_KEY else "❌ Missing",
        "Eleven Labs API Key": "✓ Loaded" if settings.ELEVENLABS_API_KEY else "❌ Missing",
        "Alchemy RPC": "✓ Configured" if settings.ALCHEMY_RPC_URL else "⚠️  Using API key",
        "Reasoning Model": settings.REASONING_MODEL,
        "Voice Model": settings.VOICE_MODEL,
        "Voice ID": settings.VOICE_ID[:8] + "...",
    }
    
    for key, value in checks.items():
        status = "✓" if isinstance(value, str) and value.startswith("✓") else "→"
        print(f"  {status} {key}: {value}")
    
    return all(v != "❌ Missing" for v in checks.values() if isinstance(v, str))


def test_openai():
    """Test OpenAI connection and reasoning capabilities."""
    print_header("🧠 OPENAI REASONING ENGINE")
    
    print(f"  Enabled: {openai_reasoner.enabled}")
    print(f"  Model: {openai_reasoner.current_model()}")
    print(f"  Client: {'✓ Initialized' if openai_reasoner.client else '❌ Not initialized'}")
    
    if openai_reasoner.enabled:
        try:
            # Test with simple message
            response = openai_reasoner.converse("Say 'Ziggy ready' in one sentence.")
            print(f"  Test Response: {response[:60]}...")
            return "✓ OpenAI is operational"
        except Exception as e:
            return f"❌ OpenAI error: {str(e)[:50]}"
    else:
        return "⚠️  OpenAI not configured"


def test_voice():
    """Test voice engine and Eleven Labs connection."""
    print_header("🎙️  VOICE ENGINE (ELEVEN LABS)")
    
    status = voice_engine.status()
    print(f"  Enabled: {status['enabled']}")
    print(f"  Provider: {status['provider']}")
    print(f"  Model: {status['model']}")
    print(f"  Voice ID: {status['voice_id']}")
    
    if status['enabled']:
        try:
            result = voice_engine.speak("Ziggy voice engine online and ready.")
            if "error" in result:
                return f"❌ Voice synthesis failed: {result.get('error')}"
            else:
                audio_size = len(result['audio_bytes']) if 'audio_bytes' in result else 0
                return f"✓ Voice synthesis working ({audio_size} bytes audio generated)"
        except Exception as e:
            return f"❌ Voice engine error: {str(e)[:50]}"
    else:
        return "⚠️  Voice engine not configured"


def test_blockchain():
    """Test Alchemy RPC connection and real-time telemetry."""
    print_header("⛓️  BLOCKCHAIN TELEMETRY (ALCHEMY RPC)")
    
    print(f"  RPC URL: {blockchain_client.base_url[:50]}..." if blockchain_client.base_url else "❌ No RPC URL")
    print(f"  Network: {blockchain_client.network}")
    
    try:
        telemetry = blockchain_client.fetch_live_telemetry()
        if telemetry:
            print(f"  ✓ Live Block Number: #{telemetry.get('block_number', 'N/A')}")
            print(f"  ✓ Gas Price: {telemetry.get('gas_price_gwei', 'N/A')} Gwei")
            if settings.WALLET_ADDRESS:
                print(f"  ✓ Wallet: {settings.WALLET_ADDRESS[:10]}...")
            return "✓ Real-time blockchain telemetry operational"
        else:
            return "❌ Failed to fetch blockchain telemetry"
    except Exception as e:
        return f"❌ Blockchain error: {str(e)[:50]}"


def test_memory():
    """Test memory system."""
    print_header("🧬 MEMORY SYSTEM")
    
    try:
        memory.remember("test", "health_check", {"timestamp": datetime.utcnow().isoformat()})
        print(f"  ✓ Memory write successful")
        
        recalled = memory.recall(limit=1)
        print(f"  ✓ Memory recall successful ({len(recalled)} items)")
        
        summary = memory.summary()
        print(f"  ✓ Memory summary: {len(summary)} categories")
        
        return "✓ Memory system operational"
    except Exception as e:
        return f"❌ Memory error: {str(e)[:50]}"


def test_task_engine():
    """Test task management."""
    print_header("📋 TASK ENGINE")
    
    try:
        # Create test task
        task = task_engine.create(
            title="System Health Check",
            details="Automated function validation",
            owner="scout",
            value_gbp=0
        )
        print(f"  ✓ Task created: {task['id'][:12]}...")
        
        # List tasks
        tasks = task_engine.list()
        print(f"  ✓ Tasks in system: {len(tasks)}")
        
        # Decide on task
        decision = task_engine.decide(task['id'], accepted=True)
        print(f"  ✓ Task decision recorded: {decision['status']}")
        
        return "✓ Task engine operational"
    except Exception as e:
        return f"❌ Task engine error: {str(e)[:50]}"


def test_cognitive_state():
    """Test cognitive state management."""
    print_header("🧠 COGNITIVE STATE")
    
    try:
        cognitive_state.thinking()
        state = cognitive_state.get()
        print(f"  ✓ Current state: {state}")
        
        cognitive_state.idle()
        state = cognitive_state.get()
        print(f"  ✓ Updated state: {state}")
        
        return "✓ Cognitive state management operational"
    except Exception as e:
        return f"❌ Cognitive state error: {str(e)[:50]}"


def test_integrations():
    """Test integration status."""
    print_header("🔌 INTEGRATIONS STATUS")
    
    try:
        status = integration_status()
        for integration in status:
            config_status = "✓" if integration['configured'] else "⚠️"
            print(f"  {config_status} {integration['name']}: {integration['capability']}")
        
        policy = improvement_policy()
        print(f"\n  Deployment Policy: {policy['reason']}")
        print(f"  - Automatic Code Changes: {policy['automaticCodeChanges']}")
        print(f"  - Automatic Package Install: {policy['automaticPackageInstall']}")
        print(f"  - Operator Approval Required: {policy['operatorApprovalRequired']}")
        
        return "✓ Integration status retrieved"
    except Exception as e:
        return f"❌ Integration error: {str(e)[:50]}"


def test_engineers():
    """Test engineering and optimization systems."""
    print_header("⚙️  ENGINEERING & OPTIMIZATION")
    
    try:
        engineer_status = ziggy_engineer.status()
        print(f"  Engineer Status: {engineer_status}")
        
        optimizer_status = ziggy_optimizer.status()
        print(f"  Optimizer Status: {optimizer_status}")
        
        return "✓ Engineering systems operational"
    except Exception as e:
        return f"❌ Engineering error: {str(e)[:50]}"


def main():
    """Run all tests."""
    print("\n")
    print("╔" + "="*68 + "╗")
    print("║" + "  ZiggyMax v3.1.1 - SYSTEM HEALTH & FUNCTION CONNECTIVITY TEST  ".center(68) + "║")
    print("║" + f"  {datetime.utcnow().isoformat()}  ".center(68) + "║")
    print("╚" + "="*68 + "╝")
    
    results = {}
    
    # Run all tests
    tests = [
        ("Configuration", test_config),
        ("OpenAI", test_openai),
        ("Voice Engine", test_voice),
        ("Blockchain", test_blockchain),
        ("Memory", test_memory),
        ("Task Engine", test_task_engine),
        ("Cognitive State", test_cognitive_state),
        ("Integrations", test_integrations),
        ("Engineering", test_engineers),
    ]
    
    for name, test_func in tests:
        try:
            result = test_func()
            results[name] = result if isinstance(result, str) else ("✓ PASS" if result else "❌ FAIL")
        except Exception as e:
            results[name] = f"❌ Exception: {str(e)[:40]}"
    
    # Print summary
    print_header("📊 TEST SUMMARY")
    
    passed = sum(1 for r in results.values() if r.startswith("✓"))
    failed = sum(1 for r in results.values() if r.startswith("❌"))
    warnings = sum(1 for r in results.values() if r.startswith("⚠️"))
    
    for name, result in results.items():
        print(f"  {result}")
    
    print(f"\n  Passed: {passed}/{len(results)} ✓")
    if failed > 0:
        print(f"  Failed: {failed}/{len(results)} ❌")
    if warnings > 0:
        print(f"  Warnings: {warnings}/{len(results)} ⚠️")
    
    # Final status
    print_header("🎯 DEPLOYMENT READINESS")
    
    if failed == 0:
        print("  ✓ All critical systems operational")
        print("  ✓ Ready for production deployment")
        return 0
    else:
        print("  ❌ Critical failures detected")
        print("  ❌ Please resolve failures before deployment")
        return 1


if __name__ == "__main__":
    sys.exit(main())


