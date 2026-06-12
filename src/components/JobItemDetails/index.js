import {Component} from 'react'
import Cookies from 'js-cookie'

import Header from '../Header'

class JobItemDetails extends Component {
  state = {
    jobData: {},
    skills: [],
    similarJobs: [],
    lifeAtCompany: {},
    apiStatus: 'LOADING',
  }

  componentDidMount() {
    this.getJobDetails()
  }

  getJobDetails = async () => {
    this.setState({apiStatus: 'LOADING'})

    const jwtToken = Cookies.get('jwt_token')

    const {match} = this.props
    const {id} = match.params

    const response = await fetch(`https://apis.ccbp.in/jobs/${id}`, {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    })

    const data = await response.json()

    if (response.ok === true) {
      this.setState({
        jobData: data.job_details,
        skills: data.job_details.skills,
        similarJobs: data.similar_jobs,
        lifeAtCompany: data.job_details.life_at_company,
        apiStatus: 'SUCCESS',
      })
    } else {
      this.setState({apiStatus: 'FAILURE'})
    }
  }

  renderSuccessView = () => {
    const {jobData, skills, similarJobs, lifeAtCompany} = this.state

    return (
      <div>
        <img src={jobData.company_logo_url} alt="job details company logo" />

        <h1>{jobData.title}</h1>

        <p>{jobData.rating}</p>

        <p>{jobData.location}</p>

        <p>{jobData.employment_type}</p>

        <p>{jobData.package_per_annum}</p>

        <h1>Description</h1>

        <p>{jobData.job_description}</p>

        <a href={jobData.company_website_url}>Visit</a>

        <h1>Description</h1>

        <h1>Skills</h1>

        <ul>
          {skills.map(eachSkill => (
            <li key={eachSkill.name}>
              <img src={eachSkill.image_url} alt={eachSkill.name} />

              <p>{eachSkill.name}</p>
            </li>
          ))}
        </ul>

        <h1>Description</h1>

        <h1>Life at Company</h1>

        <p>{lifeAtCompany.description}</p>

        <img src={lifeAtCompany.image_url} alt="life at company" />

        <h1>Description</h1>

        <h1>Similar Jobs</h1>

        <ul>
          {similarJobs.map(eachJob => (
            <li key={eachJob.id}>
              <img
                src={eachJob.company_logo_url}
                alt="similar job company logo"
              />

              <h1>{eachJob.title}</h1>

              <p>{eachJob.rating}</p>

              <p>{eachJob.location}</p>

              <p>{eachJob.employment_type}</p>

              <p>{eachJob.job_description}</p>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  renderFailureView = () => (
    <div>
      <img
        src="https://assets.ccbp.in/frontend/react-js/failure-img.png"
        alt="failure view"
      />

      <h1>Oops! Something Went Wrong</h1>

      <p>We cannot seem to find the page you are looking for</p>

      <button type="button" onClick={this.getJobDetails}>
        Retry
      </button>
    </div>
  )

  render() {
    const {apiStatus} = this.state

    return (
      <>
        <Header />

        {apiStatus === 'LOADING' && (
          <div data-testid="loader">
            <p>Loading...</p>
          </div>
        )}

        {apiStatus === 'SUCCESS' && this.renderSuccessView()}

        {apiStatus === 'FAILURE' && this.renderFailureView()}
      </>
    )
  }
}

export default JobItemDetails
