from gltest import get_contract_factory, create_account
from gltest.assertions import tx_execution_succeeded

VERDICTS = ("SUCCESS", "PARTIAL", "FAILURE")


def test_run_consensus():
    factory = get_contract_factory("Gambit")
    contract = factory.deploy(args=[])  # deployer founds the table

    # Found one caper operation (deterministic write, no LLM).
    rc = contract.found_operation(
        args=[
            "Velvet Ledger",
            "Lift the uncut diamond from the night-deposit vault of the Meridian exchange before the Monday audit.",
        ]
    ).transact()
    assert tx_execution_succeeded(rc)

    listing = contract.get_operations(args=[0]).call()
    assert len(listing) == 1
    op_id = listing[0]["id"]
    assert listing[0]["status"] == "OPEN"
    assert len(listing[0]["steps"]) == 0

    # Co-author an ordered multi-step plan (two distinct authors).
    rc2 = contract.add_step(
        args=[
            op_id,
            "Pose as the overnight cleaning contractor to get badged into the service corridor at 02:00.",
        ]
    ).transact()
    assert tx_execution_succeeded(rc2)

    accomplice = create_account()
    rc3 = contract.connect(accomplice).add_step(
        args=[
            op_id,
            "Loop the vault camera feed for ninety seconds and crack the deposit drawer while the guard does his smoke break.",
        ]
    ).transact()
    assert tx_execution_succeeded(rc3)

    # The AI consensus write: the Mastermind simulates the WHOLE plan end to end.
    # Validators must agree on the verdict exactly and the odds within tolerance;
    # the record is then sealed deterministically.
    rc4 = contract.run(args=[op_id]).transact()
    assert tx_execution_succeeded(rc4)

    after = contract.get_operation(args=[op_id]).call()
    print(
        f"\n[GAMBIT] Mastermind verdict={after['verdict']} "
        f"odds={after['odds']} breakpoint={after['breakpoint']} "
        f"narrative={after['narrative']!r}"
    )
    assert after["status"] == "RUN"
    assert after["verdict"] in VERDICTS
    assert 0 <= int(after["odds"]) <= 100
    bp = int(after["breakpoint"])
    assert -1 <= bp <= len(after["steps"]) - 1
    if after["verdict"] == "SUCCESS":
        assert bp == -1

    stats = contract.get_stats(args=[]).call()
    assert int(stats["operations"]) == 1
    assert int(stats["steps"]) == 2
    assert int(stats["runs"]) == 1
