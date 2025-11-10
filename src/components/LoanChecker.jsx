import React, { useState } from 'react'

function calcEMI(P, annualRatePercent, years){
  const r = annualRatePercent/1200
  const n = Math.round(years*12)
  if(n <= 0) return 0
  if(r === 0) return P / n
  const emi = P * r * Math.pow(1+r,n) / (Math.pow(1+r,n)-1)
  return emi
}

export default function LoanChecker(){
  const [name,setName] = useState('')
  const [age,setAge] = useState('')
  const [salary,setSalary] = useState('')
  const [existing,setExisting] = useState('')
  const [loanAmt,setLoanAmt] = useState('')
  const [tenureYears,setTenureYears] = useState(5)
  const [annualRate,setAnnualRate] = useState(10)
  const [result,setResult] = useState(null)

  function validateInputs(){
    const errors = []
    if(!name.trim()) errors.push('Name is required.')
    const ageN = Number(age)
    if(!age || isNaN(ageN)) errors.push('Valid age is required.')
    if(ageN < 21 || ageN > 60) errors.push('Age must be between 21 and 60.')
    const sal = Number(salary)
    if(!salary || isNaN(sal) || sal <= 0) errors.push('Monthly salary must be a positive number.')
    const exist = Number(existing) || 0
    if(isNaN(exist) || exist < 0) errors.push('Existing EMI / Debts must be 0 or a positive number.')
    const loan = Number(loanAmt)
    if(!loanAmt || isNaN(loan) || loan <= 0) errors.push('Requested loan amount must be a positive number.')
    return errors
  }

  function checkEligibility(){
    const errors = validateInputs()
    if(errors.length){
      setResult({eligible:false,reasons:errors})
      return
    }

    const sal = Number(salary)
    const exist = Number(existing) || 0
    const loan = Number(loanAmt)

    const proposedEMI = calcEMI(loan, Number(annualRate), Number(tenureYears))
    const dti = ((exist + proposedEMI) / sal) * 100

    const reasons = []
    if(dti > 60) reasons.push(`DTI too high (${dti.toFixed(1)}%). Must be ≤ 60%.`)
    if(Number(age) < 21 || Number(age) > 60) reasons.push('Age not in permitted range (21-60).')
    if(loan > 10 * sal) reasons.push('Requested loan exceeds 10 × Monthly Salary.')

    if(reasons.length === 0){
      setResult({eligible:true,details:{proposedEMI:proposedEMI.toFixed(2),dti:dti.toFixed(1)}})
    } else {
      setResult({eligible:false,reasons,details:{proposedEMI:proposedEMI.toFixed(2),dti:dti.toFixed(1)}})
    }
  }

  function resetForm(){
    setName('')
    setAge('')
    setSalary('')
    setExisting('')
    setLoanAmt('')
    setResult(null)
  }

  return (
    <div className="loan-root">
      <h1>Loan Eligibility Checker</h1>

      <div className="form">
        <label>Name</label>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Full name" />

        <label>Age</label>
        <input value={age} onChange={e=>setAge(e.target.value)} type="number" min="0" />

        <label>Monthly Salary (₹)</label>
        <input value={salary} onChange={e=>setSalary(e.target.value)} type="number" min="0" />

        <label>Existing EMI / Debts (₹)</label>
        <input value={existing} onChange={e=>setExisting(e.target.value)} type="number" min="0" />

        <label>Requested Loan Amount (₹)</label>
        <input value={loanAmt} onChange={e=>setLoanAmt(e.target.value)} type="number" min="0" />

        <div className="assumptions">
          <div>
            <label>Tenure (years)</label>
            <input value={tenureYears} onChange={e=>setTenureYears(e.target.value)} type="number" min="1" />
          </div>
          <div>
            <label>Annual Rate (%)</label>
            <input value={annualRate} onChange={e=>setAnnualRate(e.target.value)} type="number" min="0" step="0.1" />
          </div>
        </div>

        <div className="actions">
          <button onClick={checkEligibility}>Check Loan Eligibility</button>
          <button className="muted" onClick={resetForm} type="button">Reset</button>
        </div>
      </div>

      <div className="result">
        {result && result.eligible && (
          <div className="card success">
            <h3>Eligible</h3>
            <p>Proposed EMI: ₹ {result.details.proposedEMI}</p>
            <p>DTI: {result.details.dti}%</p>
          </div>
        )}

        {result && !result.eligible && (
          <div className="card danger">
            <h3>Not Eligible</h3>
            <ul>
              {result.reasons.map((r,i)=>(<li key={i}>{r}</li>))}
            </ul>
            {result.details && (
              <div className="summary">
                <p>Proposed EMI: ₹ {result.details.proposedEMI}</p>
                <p>DTI: {result.details.dti}%</p>
              </div>
            )}
          </div>
        )}
      </div>

      <p className="note">Note: Proposed EMI is calculated using standard EMI formula with the provided tenure and annual rate. You can change those assumptions above.</p>
    </div>
  )
}
