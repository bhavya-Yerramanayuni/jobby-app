import {Component} from 'react'
import Cookies from 'js-cookie'
import {Link} from 'react-router-dom'

import Header from '../Header'

const employmentTypesList = [
  {
    label: 'Full Time',
    employmentTypeId: 'FULLTIME',
  },
  {
    label: 'Part Time',
    employmentTypeId: 'PARTTIME',
  },
  {
    label: 'Freelance',
    employmentTypeId: 'FREELANCE',
  },
  {
    label: 'Internship',
    employmentTypeId: 'INTERNSHIP',
  },
]

const salaryRangesList = [
  {
    salaryRangeId: '1000000',
    label: '10 LPA and above',
  },
  {
    salaryRangeId: '2000000',
    label: '20 LPA and above',
  },
  {
    salaryRangeId: '3000000',
    label: '30 LPA and above',
  },
  {
    salaryRangeId: '4000000',
    label: '40 LPA and above',
  },
]

// Added locationsList to fulfill the Enhancement Filter requirements
const locationsList = [
  {
    locationId: 'HYDERABAD',
    label: 'Hyderabad',
  },
  {
    locationId: 'DELHI',
    label: 'Delhi',
  },
  {
    locationId: 'MUMBAI',
    label: 'Mumbai',
  },
  {
    locationId: 'BANGALORE',
    label: 'Bangalore',
  },
  {
    locationId: 'CHENNAI',
    label: 'Chennai',
  },
]

class Jobs extends Component {
  state = {
    jobsList: [],
    profileData: {},
    searchInput: '',
    employmentType: [],
    salaryRange: '',
    location: [], // Added array to track checked locations
    apiStatus: 'INITIAL',
    profileStatus: 'INITIAL',
  }

  componentDidMount() {
    this.getProfile()
    this.getJobs()
  }

  getProfile = async () => {
    this.setState({profileStatus: 'LOADING'})

    const jwtToken = Cookies.get('jwt_token')

    const response = await fetch('https://apis.ccbp.in/profile', {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    })

    const data = await response.json()

    if (response.ok === true) {
      this.setState({
        profileData: data.profile_details,
        profileStatus: 'SUCCESS',
      })
    } else {
      this.setState({profileStatus: 'FAILURE'})
    }
  }

  getJobs = async () => {
    this.setState({apiStatus: 'LOADING'})

    const {searchInput, employmentType, salaryRange, location} = this.state

    const employmentTypes = employmentType.join(',')

    const locations = location.join(',').toLowerCase()

    const jwtToken = Cookies.get('jwt_token')

    const url = `https://apis.ccbp.in/jobs?employment_type=${employmentTypes}&minimum_package=${salaryRange}&search=${searchInput}&location=${locations}`

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    })

    const data = await response.json()

    if (response.ok === true) {
      this.setState({
        jobsList: data.jobs,
        apiStatus: 'SUCCESS',
      })
    } else {
      this.setState({apiStatus: 'FAILURE'})
    }
  }

  onChangeSearch = event => {
    this.setState({searchInput: event.target.value})
  }

  onClickSearch = () => {
    this.getJobs()
  }

  onChangeEmployment = event => {
    const {employmentType} = this.state

    let updatedList = employmentType

    if (event.target.checked === true) {
      updatedList = [...employmentType, event.target.id]
    } else {
      updatedList = employmentType.filter(
        eachItem => eachItem !== event.target.id,
      )
    }

    this.setState(
      {
        employmentType: updatedList,
      },
      this.getJobs,
    )
  }

  onChangeSalary = event => {
    this.setState({salaryRange: event.target.id}, this.getJobs)
  }

  onChangeLocation = event => {
    const {location} = this.state
    let updatedLocationList = location

    if (event.target.checked === true) {
      updatedLocationList = [...location, event.target.id]
    } else {
      updatedLocationList = location.filter(
        eachItem => eachItem !== event.target.id,
      )
    }

    this.setState(
      {
        location: updatedLocationList,
      },
      this.getJobs,
    )
  }

  renderProfile = () => {
    const {profileData} = this.state

    return (
      <div>
        <img src={profileData.profile_image_url} alt="profile" />

        <h1>{profileData.name}</h1>

        <p>{profileData.short_bio}</p>
      </div>
    )
  }

  renderJobs = () => {
    const {jobsList} = this.state

    if (jobsList.length === 0) {
      return (
        <div>
          <img
            src="https://assets.ccbp.in/frontend/react-js/no-jobs-img.png"
            alt="no jobs"
          />

          <h1>No Jobs Found</h1>

          <p>We could not find any jobs. Try other filters</p>
        </div>
      )
    }

    return (
      <ul>
        {jobsList.map(eachJob => (
          <li key={eachJob.id}>
            <Link to={`/jobs/${eachJob.id}`}>
              <img src={eachJob.company_logo_url} alt="company logo" />

              <h1>{eachJob.title}</h1>

              <p>{eachJob.rating}</p>

              <p>{eachJob.location}</p>

              <p>{eachJob.employment_type}</p>

              <h1>Description</h1>

              <p>{eachJob.job_description}</p>
            </Link>
          </li>
        ))}
      </ul>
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

      <button type="button" onClick={this.getJobs}>
        Retry
      </button>
    </div>
  )

  render() {
    const {apiStatus, profileStatus} = this.state

    return (
      <>
        <Header />

        <div>
          <input type="search" onChange={this.onChangeSearch} />

          <button
            type="button"
            data-testid="searchButton"
            onClick={this.onClickSearch}
          >
            Search
          </button>

          <div>
            {profileStatus === 'LOADING' && (
              <div data-testid="loader">
                <p>Loading...</p>
              </div>
            )}

            {profileStatus === 'SUCCESS' && this.renderProfile()}

            {profileStatus === 'FAILURE' && (
              <button type="button" onClick={this.getProfile}>
                Retry
              </button>
            )}
          </div>

          <h1>Type of Employment</h1>

          <ul>
            {employmentTypesList.map(eachItem => (
              <li key={eachItem.employmentTypeId}>
                <input
                  type="checkbox"
                  id={eachItem.employmentTypeId}
                  onChange={this.onChangeEmployment}
                />

                <label htmlFor={eachItem.employmentTypeId}>
                  {eachItem.label}
                </label>
              </li>
            ))}
          </ul>

          <h1>Salary Range</h1>

          <ul>
            {salaryRangesList.map(eachItem => (
              <li key={eachItem.salaryRangeId}>
                <input
                  type="radio"
                  id={eachItem.salaryRangeId}
                  name="salary"
                  onChange={this.onChangeSalary}
                />

                <label htmlFor={eachItem.salaryRangeId}>{eachItem.label}</label>
              </li>
            ))}
          </ul>

          <h1>Location</h1>
          <ul>
            {locationsList.map(eachLocation => (
              <li key={eachLocation.locationId}>
                <input
                  type="checkbox"
                  id={eachLocation.locationId}
                  onChange={this.onChangeLocation}
                />
                <label htmlFor={eachLocation.locationId}>
                  {eachLocation.label}
                </label>
              </li>
            ))}
          </ul>

          {apiStatus === 'LOADING' && (
            <div data-testid="loader">
              <p>Loading...</p>
            </div>
          )}

          {apiStatus === 'SUCCESS' && this.renderJobs()}

          {apiStatus === 'FAILURE' && this.renderFailureView()}
        </div>
      </>
    )
  }
}

export default Jobs
